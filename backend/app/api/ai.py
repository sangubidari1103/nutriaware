from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.dependencies import get_current_user
from app.models import Conversation, ChatMessage, User
from app.schemas import ChatMessageIn, ChatMessageOut, ConversationOut
from app.services.ai_service import ai_service

router = APIRouter()


@router.post("/chat", response_model=ChatMessageOut)
def chat(
    msg: ChatMessageIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not ai_service.is_available():
        raise HTTPException(status_code=503, detail="AI assistant is currently unavailable")

    conversation = None
    if msg.conversation_id:
        conversation = db.query(Conversation).filter(
            Conversation.id == msg.conversation_id, Conversation.user_id == current_user.id
        ).first()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conversation = Conversation(user_id=current_user.id, title=msg.message[:60])
        db.add(conversation)
        db.flush()

    user_msg = ChatMessage(conversation_id=conversation.id, role="user", content=msg.message)
    db.add(user_msg)
    db.flush()

    # Build system prompt with safety guidelines
    system_prompt = (
        "You are NutriAware, a health and nutrition education assistant. "
        "You provide general, evidence-based nutrition information, with a focus on Indian food habits. "
        "You are NOT a doctor. Never diagnose, never prescribe medication, never recommend stopping treatment, "
        "never claim any food cures a disease, avoid extreme fasting/dieting and unverified supplements. "
        "For pregnancy, children, chronic diseases, or eating disorders, urge consulting a qualified professional. "
        "Distinguish general educational info from personalized medical advice. Reply in the user's language, "
        "preferably English unless asked otherwise. Use markdown. Keep answers concise and educational."
    )

    messages = [{"role": "system", "content": system_prompt}]
    # include recent history
    history = (
        db.query(ChatMessage)
        .filter(ChatMessage.conversation_id == conversation.id)
        .order_by(ChatMessage.created_at.asc())
        .limit(20)
        .all()
    )
    for m in history:
        messages.append({"role": m.role, "content": m.content})

    import asyncio
    try:
        reply = asyncio.run(ai_service.chat(messages))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    assistant_msg = ChatMessage(conversation_id=conversation.id, role="assistant", content=reply)
    db.add(assistant_msg)

    if not conversation.title or conversation.title == msg.message[:60]:
        conversation.title = msg.message[:60]

    db.commit()
    db.refresh(assistant_msg)
    return assistant_msg


@router.get("/conversations", response_model=list[ConversationOut])
def list_conversations(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id)
        .order_by(Conversation.created_at.desc())
        .all()
    )


@router.get("/conversations/{conversation_id}/messages", response_model=list[ChatMessageOut])
def get_messages(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id, Conversation.user_id == current_user.id
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return db.query(ChatMessage).filter(ChatMessage.conversation_id == conversation_id).order_by(ChatMessage.created_at.asc()).all()


@router.post("/label-scan")
async def label_scan(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    allowed = {"image/jpeg", "image/png", "image/webp"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Only JPEG, PNG and WEBP images are allowed")
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image too large (max 5 MB)")

    import base64
    b64 = base64.b64encode(contents).decode("utf-8")

    if not ai_service.is_available():
        return {
            "available": False,
            "message": "AI vision is not configured. Please enter label details manually.",
            "extracted": None,
        }

    extracted = await ai_service.analyze_label(b64, file.content_type)
    if extracted is None:
        return {
            "available": False,
            "message": "AI vision unavailable. Enter label details manually.",
            "extracted": None,
        }

    return {"available": True, "message": "Label extracted", "extracted": extracted}
