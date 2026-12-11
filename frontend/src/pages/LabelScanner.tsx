"use client";

import { useState } from "react";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/input";
import { Scan, RotateCw, Copy } from "lucide-react";

const FIELDS = [
  { key: "serving_size", label: "Serving Size", unit: "" },
  { key: "calories", label: "Calories", unit: "kcal" },
  { key: "total_sugar_g", label: "Total Sugar", unit: "g" },
  { key: "protein_g", label: "Protein", unit: "g" },
  { key: "total_fat_g", label: "Total Fat", unit: "g" },
  { key: "saturated_fat_g", label: "Saturated Fat", unit: "g" },
  { key: "sodium_mg", label: "Sodium", unit: "mg" },
  { key: "fibre_g", label: "Fibre", unit: "g" },
];

export default function LabelScanner() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<any>(null);
  const [available, setAvailable] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [msg, setMsg] = useState("");
  const [corrections, setCorrections] = useState<Record<string, string>>({});

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) { alert("Please upload an image."); return; }
    if (f.size > 5 * 1024 * 1024) { alert("Image too large (max 5 MB)."); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setExtracted(null);
    setAvailable(true);
    setMsg("");
  };

  const scan = async () => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    setExtracted(null);
    setScanning(true);
    setMsg("");
    try {
      const res = await api.post("/ai/label-scan", fd);
      setAvailable(res.data.available);
      setMsg(res.data.message);
      setExtracted(res.data.extracted || {});
      setCorrections({});
    } catch (err: any) {
      if (err.response?.status === 401) {
        setMsg("Please sign in to scan food labels with AI vision.");
      } else {
        setMsg(err.response?.data?.detail || "Scan failed.");
      }
      setAvailable(false);
    } finally {
      setScanning(false);
    }
  };

  const updateCorrection = (key: string, val: string) => {
    setCorrections((prev) => ({ ...prev, [key]: val }));
  };

  const ex = extracted || {};
  const getVal = (key: string) => {
    if (corrections[key] !== undefined) return corrections[key];
    const v = ex[key];
    if (Array.isArray(v)) return v.join(", ");
    return v != null ? String(v) : "";
  };
  const numVal = (key: string) => {
    const n = Number(getVal(key));
    return Number.isFinite(n) && getVal(key) !== "" ? n : null;
  };
  const highFlags: string[] = [];
  if ((numVal("total_sugar_g") ?? 0) > 15) highFlags.push("High sugar");
  if ((numVal("sodium_mg") ?? 0) > 400) highFlags.push("High sodium");
  if ((numVal("saturated_fat_g") ?? 0) > 5) highFlags.push("High saturated fat");

  return (
    <div className="px-4 py-8 md:px-12 max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Food Label Scanner</h1>
          <p className="text-muted-foreground">Upload a packaged food nutrition label to extract values.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="flex flex-col">
          <CardHeader><CardTitle>Upload Label</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="border-2 border-dashed border-input rounded-xl p-8 text-center hover:border-primary transition cursor-pointer relative">
              <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFile} />
              {!preview ? (
                <div className="space-y-2"><Scan className="h-8 w-8 text-muted-foreground mx-auto" /><p className="text-sm text-muted-foreground">Click to upload JPG/PNG/WEBP</p></div>
              ) : (
                <div className="relative">
                  <img src={preview} alt="preview" className="max-h-64 rounded-lg mx-auto object-cover" />
                  <button type="button" onClick={() => { setPreview(null); setFile(null); setExtracted(null); }} className="absolute -top-3 -right-3 bg-destructive text-white rounded-full p-1 text-xs">Remove</button>
                </div>
              )}
            </div>
            <Button onClick={scan} disabled={!file || scanning} className="w-full">
              {scanning ? "Scanning..." : extracted ? "Re-scan" : "Scan Label"}
            </Button>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">Extracted Values <RotateCw className="h-4 w-4 ml-1 opacity-50" /></CardTitle>
            <span className={`text-xs font-medium px-2 py-1 rounded ${available ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
              {available ? "AI vision available" : "Manual / fallback mode"}
            </span>
          </CardHeader>
          <CardContent className="space-y-2">
            {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
            {extracted ? (
              <div className="space-y-1">
                {FIELDS.map((f) => {
                  const val = getVal(f.key);
                  return (
                    <div key={f.key} className="flex justify-between items-center p-2 border-b border-input last:border-0">
                      <span className="text-sm text-muted-foreground">{f.label}</span>
                      <div className="flex items-center gap-2">
                        <Input value={val} onChange={(e) => updateCorrection(f.key, e.target.value)} className="w-32 text-sm" />
                        {val !== "" && f.unit && <span className="text-xs text-muted-foreground">{f.unit}</span>}
                      </div>
                    </div>
                  );
                })}
                <div className="pt-2 border-t border-input">
                  <Label htmlFor="ingredients">Ingredients</Label>
                  <Input id="ingredients" value={getVal("ingredients")} onChange={(e) => updateCorrection("ingredients", e.target.value)} className="w-full text-sm" />
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No label scanned yet.</p>
            )}
            {highFlags.length > 0 && (
              <div className="p-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-900 text-xs">
                <strong>Watch out:</strong> {highFlags.join(", ")}. Criteria: sugar above 15g, sodium above 400mg, saturated fat above 5g per serving.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">
          Values are extracted via AI vision and may contain errors. Always verify against the physical label. Never
          invent unreadable values — leave them blank. This is educational, not medical advice.
        </CardContent>
      </Card>
    </div>
  );
}
