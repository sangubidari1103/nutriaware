"use client";

import { useEffect, useState } from "react";
import { api } from "@/api";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Trophy, History } from "lucide-react";

export default function Quiz() {
  const [lang] = useState<Language>(getStoredLanguage());
  const [cats, setCats] = useState<string[]>(["macronutrients", "micronutrients", "indian_foods", "awareness"]);
  const [cat, setCat] = useState("macronutrients");
  const [diff, setDiff] = useState("easy");
  const [stage, setStage] = useState<"select" | "play" | "result">("select");
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [qIndex, setQIndex] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const start = async () => {
    setErr(null);
    const res = await api.get("/quiz/questions", { params: { category: cat, difficulty: diff, limit: 8 } });
    setQuestions(res.data);
    setStage("play");
    setQIndex(0);
    setAnswers({});
  };

  const submit = async () => {
    setSubmitting(true);
    setErr(null);
    const ans = Object.entries(answers).map(([qid, opt]) => ({ question_id: Number(qid), selected_option: opt }));
    try {
      const res = await api.post("/quiz/submit", { category: cat, difficulty: diff, answers: ans });
      setResult(res.data);
      setStage("result");
    } catch (e: any) {
      if (e.response?.status === 401) {
        setErr("Please sign in to submit and save your quiz score.");
      } else {
        setErr(e.response?.data?.detail || "Failed to submit quiz.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const current = questions[qIndex];

  return (
    <div className="px-4 py-10 md:px-12 max-w-2xl mx-auto space-y-6">
      {stage === "select" && (
        <Card>
          <CardContent className="p-8 text-center">
            <Shield className="h-10 w-10 text-primary mx-auto mb-4" />
            <h2 className="font-serif text-2xl font-bold text-foreground mb-2">Health Quiz</h2>
            <p className="text-muted-foreground mb-6">Test your nutrition knowledge.</p>
            <div className="grid md:grid-cols-2 gap-3">
              <select value={cat} onChange={(e) => setCat(e.target.value)} className="p-2 border border-input rounded-md bg-background">
                {cats.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={diff} onChange={(e) => setDiff(e.target.value)} className="p-2 border border-input rounded-md bg-background">
                <option>easy</option><option>medium</option><option>hard</option>
              </select>
            </div>
            <Button onClick={start} className="mt-4 w-full">Start Quiz</Button>
          </CardContent>
        </Card>
      )}

      {stage === "play" && (
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-muted-foreground">Question {qIndex + 1} of {questions.length}</span>
              <span className="text-sm font-medium text-foreground">{diff}</span>
            </div>
            <CardTitle className="mb-4">{current?.question}</CardTitle>
            <div className="space-y-2">
              {["A", "B", "C", "D"].map((opt) => {
                const label = current?.[`option_${opt.toLowerCase()}`];
                const selected = answers[current?.id] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => setAnswers({ ...answers, [current!.id]: opt })}
                    className={`w-full text-left p-3 rounded-lg border transition text-sm ${selected ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-input hover:bg-accent"}`}
                  >
                    {opt}. {label}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex justify-between">
              {qIndex > 0 && <Button variant="outline" onClick={() => setQIndex(qIndex - 1)}>Previous</Button>}
              {qIndex < questions.length - 1 ? (
                <Button onClick={() => setQIndex(qIndex + 1)}>Next</Button>
              ) : (
                <Button onClick={submit} disabled={submitting}>Finish Quiz</Button>
              )}
            </div>
            {err && <div className="mt-4 text-sm text-destructive">{err}</div>}
          </CardContent>
        </Card>
      )}

      {stage === "result" && (
        <Card>
          <CardContent className="p-8 text-center">
            <Trophy className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="font-serif text-3xl font-bold text-foreground mb-2">Quiz Complete</h2>
            <div className="text-6xl font-bold text-primary mb-2">{result.score} / {result.total_questions}</div>
            <p className="text-muted-foreground mb-6">{result.percentage}%</p>
            <div className="flex gap-2 justify-center">
              <Button onClick={() => setStage("select")}>Try Again</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
