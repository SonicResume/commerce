import { auth } from "@/react-app/lib/firebase";
import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun } from "docx";
import mammoth from "mammoth";
import { useState, useRef } from "react";
import {
  Music2, Youtube, Film, Image, Megaphone, PenLine, Sparkles,
  RefreshCw,
  Expand,
  FileText,
  CheckCircle,
  MessageSquare,
  Languages,
  Copy,
  ArrowRight,
  Upload,
  X,
  Download,
  Loader2,
} from "lucide-react";

import { ToneSelector } from "@/react-app/components/ToneSelector";
import { LanguageSelector } from "@/react-app/components/LanguageSelector";
import {
  contentTypes,
} from "@/react-app/components/ContentTypeSelector";

type Tool =
  | "rewrite"
  | "expand"
  | "summarize"
  | "grammar"
  | "tone"
  | "translate";

const tools = [
  {
    id: "rewrite" as Tool,
    label: "Optimize",
    icon: RefreshCw,
    description: "Improve clarity and flow without inventing facts",
  },
  {
    id: "expand" as Tool,
    label: "Expand",
    icon: Expand,
    description: "Expand the selected content using supplied facts",
  },
  {
    id: "summarize" as Tool,
    label: "Shorten",
    icon: FileText,
    description: "Create a shorter version",
  },
  {
    id: "grammar" as Tool,
    label: "Fix",
    icon: CheckCircle,
    description: "Clean and correct text",
  },
  {
    id: "tone" as Tool,
    label: "Style",
    icon: MessageSquare,
    description: "Adjust tone",
  },
  {
    id: "translate" as Tool,
    label: "Translate",
    icon: Languages,
    description: "Convert for global markets",
  },
];

const tones = [
  "Professional",
  "Casual",
  "Formal",
  "Friendly",
  "Persuasive",
  "Academic",
];

const languages = [
  "Spanish",
  "French",
  "German",
  "Italian",
  "Portuguese",
  "Japanese",
  "Chinese",
  "Korean",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_TEXT_LENGTH = 50000;


async function commerceFetch(url: string, options: RequestInit = {}) {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to NOAH Commerce.");
  }

  const token = await user.getIdToken();
  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${token}`);

  return fetch(url, {
    ...options,
    headers,
    cache: "no-store",
  });
}

const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://my-backend-1-qdhh.onrender.com";

const creativeWorkflows = [
  { name: "Product Launch Kit",
    description: "Complete product sales and marketing package",
    task: "Create a complete product launch package including product title, sales description, SEO keywords, marketplace listing, Facebook and Instagram advertisements, promotional email, flyer copy, video script and a seven-day launch schedule. Use supplied product facts only. Do not invent prices, reviews or claims." },

  { name: "Music & lyrics", description: "Original lyrics, song structure and production direction", task: "Create original lyrics with verse, chorus and bridge, plus genre, tempo, arrangement and vocal production notes. Do not imitate existing lyrics." },
  { name: "YouTube launch", description: "A complete video publishing and promotion package", task: "Produce five searchable titles, a complete video description, relevant tags, thumbnail text, a pinned comment, a short trailer script and three social posts. Do not invent links or claims." },
  { name: "Video production", description: "Scripts, shot lists and production plans", task: "Create a timed script, scene-by-scene storyboard, shot list, voiceover, on-screen text and editing notes." },
  { name: "Artwork direction", description: "Cover art and thumbnail creative briefs", task: "Produce three distinct art concepts with composition, typography, palette, image generation prompts, and platform-specific crop guidance." },
  { name: "Marketing campaign", description: "Coordinated ads, emails and social content", task: "Create a campaign strategy, audience segments, offer, landing page copy, three ads, three emails, seven social posts and a publishing schedule. Flag assumptions and avoid invented testimonials." },
];

const serviceFields: Record<string, string[]> = {
  "product launch kit": [
    "Product name", "Price", "Features and benefits",
    "Target audience", "Sales platforms", "Brand style"
  ],
  "music & lyrics": [
    "Song title or theme", "Genre", "Mood",
    "Language", "Vocal style", "Tempo"
  ],
  "youtube launch": [
    "Video title", "Channel name", "Video subject",
    "Target audience", "Video category"
  ],
  "video production": [
    "Video concept", "Duration", "Visual style",
    "Target audience", "Voiceover requirements"
  ],
  "artwork direction": [
    "Artwork subject", "Artistic style", "Colours",
    "Dimensions", "Text or title"
  ],
  "marketing campaign": [
    "Business name", "Product or service",
    "Target audience", "Marketing platform",
    "Campaign objective", "Brand voice"
  ]
};

export default function ToolPage() {
  const [details, setDetails] = useState<Record<string, string>>({});
  const [studio, setStudio] = useState(-1);
  const [artTitle, setArtTitle] = useState("");
  const [artSubtitle, setArtSubtitle] = useState("");
  const [artImage, setArtImage] = useState<File | null>(null);
  const [artFormat, setArtFormat] = useState("square");
  const [artPreview, setArtPreview] = useState("");
  const [artError, setArtError] = useState("");
  const [artBusy, setArtBusy] = useState(false);
  const renderArtwork = async () => {
    setArtBusy(true); setArtError(""); setArtPreview("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = artFormat === "square" ? 3000 : 1280;
      canvas.height = artFormat === "square" ? 3000 : 720;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      const w = canvas.width, h = canvas.height;
      const gradient = ctx.createLinearGradient(0,0,w,h);
      gradient.addColorStop(0,"#20103f"); gradient.addColorStop(1,"#7652bc");
      ctx.fillStyle=gradient; ctx.fillRect(0,0,w,h);
      if (artImage) {
        const bitmap = await createImageBitmap(artImage);
        const scale = Math.max(w/bitmap.width,h/bitmap.height);
        ctx.drawImage(bitmap,(w-bitmap.width*scale)/2,(h-bitmap.height*scale)/2,bitmap.width*scale,bitmap.height*scale); bitmap.close();
      }
      const shade=ctx.createLinearGradient(0,h*.25,0,h); shade.addColorStop(0,"transparent"); shade.addColorStop(1,"rgba(20,10,40,.94)"); ctx.fillStyle=shade; ctx.fillRect(0,0,w,h);
      ctx.fillStyle="#ffffff"; ctx.textBaseline="bottom";
      let size=Math.round(h*.12); ctx.font=`bold ${size}px sans-serif`;
      while(ctx.measureText(artTitle).width>w*.84 && size>12){size--;ctx.font=`bold ${size}px sans-serif`;}
      ctx.fillText(artTitle,w*.08,h*.82,w*.84);
      ctx.font=`${Math.round(h*.045)}px sans-serif`; ctx.fillText(artSubtitle,w*.08,h*.91,w*.84);
      setArtPreview(canvas.toDataURL("image/png"));
    } catch(e) { setArtError(e instanceof Error ? e.message : "Artwork could not be created"); } finally {setArtBusy(false);}
  };
  const [selectedTool, setSelectedTool] = useState<Tool>("rewrite");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isReadingFile, setIsReadingFile] = useState(false);

  const [selectedTone, setSelectedTone] = useState(tones[0]);
  const [selectedLanguage, setSelectedLanguage] = useState(languages[0]);
  const [selectedContentType, setSelectedContentType] = useState(
    contentTypes[0].id
  );

  const [errorMessage, setErrorMessage] = useState("");
  const [versions, setVersions] = useState<string[]>([]);
  const [brief, setBrief] = useState("");
  const [copied, setCopied] = useState(false);

  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      alert("File is too large. Please upload a file smaller than 10MB.");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    const extension = file.name.split(".").pop()?.toLowerCase();

    const supportedTextFiles = ["txt", "md"];
    const supportedDocumentFiles = ["pdf", "docx", "jpg", "jpeg", "png"];

    if (
      !extension ||
      (!supportedTextFiles.includes(extension) &&
        !supportedDocumentFiles.includes(extension))
    ) {
      alert(
        "Unsupported file type. Please upload PDF, DOCX, TXT, MD, JPG, JPEG, or PNG."
      );

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setIsReadingFile(true);
    setOutputText("");
    setUploadedFile({
      name: file.name,
      size: file.size,
    });

    try {
      let extractedText = "";

      if (supportedTextFiles.includes(extension)) {
        extractedText = await file.text();
      } else if (extension === "docx") {
        const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
        extractedText = result.value;
      } else {
        const formData = new FormData();
        formData.append("file", file);

        const response = await commerceFetch(`${API_URL}/api/commerce/extract`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            errorText || "Failed to extract text from the document."
          );
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(
            data.error || "Failed to extract text from the document."
          );
        }

        extractedText = data.extractedText || "";
      }

      if (!extractedText.trim()) {
        throw new Error(
          "No readable text was found in the uploaded document."
        );
      }

      if (extractedText.length > MAX_TEXT_LENGTH) {
        extractedText = extractedText.slice(0, MAX_TEXT_LENGTH);

        alert(
          `The document contains more than ${MAX_TEXT_LENGTH.toLocaleString()} characters. The first ${MAX_TEXT_LENGTH.toLocaleString()} characters were loaded.`
        );
      }

      setInputText(extractedText);
    } catch (error: any) {
      setUploadedFile(null);
      setInputText("");

      alert(
        error?.message ||
          "Failed to read the document. Please try again."
      );

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } finally {
      setIsReadingFile(false);
    }
  };

  const clearUploadedFile = () => {
    setUploadedFile(null);
    setInputText("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleResetAll = () => {
    setInputText("");
    setOutputText("");
    setUploadedFile(null);
    setCopied(false);
    setVersions([]);
    setBrief("");
    setDetails({});
    setErrorMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const categoryName = String(
    (contentTypes.find(c => c.id === selectedContentType) as {label?: string; name?: string} | undefined)?.label || (contentTypes.find(c => c.id === selectedContentType) as {name?: string} | undefined)?.name
    || selectedContentType
  );

  const projectDetails = Object.entries(details)
    .filter(([, value]) => value.trim())
    .map(([key, value]) => `${key}: ${value}`)
    .join("\\n");

  const requestText = studio >= 0
    ? [
        `Selected service: ${creativeWorkflows[studio].name}`,
        `Required output: ${creativeWorkflows[studio].task}`,
        projectDetails,
        brief ? `Additional instructions: ${brief}` : "",
        inputText ? `Source material: ${inputText}` : "",
        "Use supplied facts only. Never invent customer reviews."
      ].filter(Boolean).join("\\n\\n")
    : selectedTool === "grammar" || selectedTool === "translate"
      ? inputText
      : [
          `Content category: ${categoryName}`,
          `Requested action: ${tools.find(t => t.id === selectedTool)?.description}`,
          brief ? `Additional instructions: ${brief}` : "",
          `Source material: ${inputText}`
        ].filter(Boolean).join("\\n\\n");

  const hasContent = Boolean(
    inputText.trim() || (studio >= 0 && projectDetails.trim())
  );

  const requestLimit =
    studio < 0 && selectedTool === "translate" ? 50000 : 5000;

  const handleProcess = async () => {
    if (!hasContent) return;

    if (requestText.length > requestLimit) {
      setErrorMessage(`Maximum request length is ${requestLimit.toLocaleString()} characters.`);
      return;
    }

    setIsProcessing(true);
    setErrorMessage("");

    try {
      let response: Response;

      if (studio < 0 && selectedTool === "translate") {
        response = await commerceFetch(`${API_URL}/api/commerce/translate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: inputText,
            targetLang: selectedLanguage,
          }),
        });
      } else {
        response = await commerceFetch(`${API_URL}/api/commerce/ai`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: requestText,
            tool: studio >= 0 ? "expand" : selectedTool,
            tone:
              studio < 0 && selectedTool === "tone"
                ? selectedTone
                : undefined,
            contentType: studio >= 0 ? creativeWorkflows[studio].name : selectedTool === "grammar" ? "Grammar correction only" : categoryName,
          }),
        });
      }

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const err = body.error || body.detail;
        throw new Error(
          err || `Request failed with status ${response.status}`
        );
      }

      const data = await response.json();

      if (studio < 0 && selectedTool === "translate") {
        if (!data.success || !data.translation) {
          throw new Error(
            data.error || "Translation failed."
          );
        }

        setOutputText(data.translation);
        setVersions(v => [data.translation, ...v].slice(0, 10));
      } else {
        if (!data.result || data.result === "AI failed safely") {
          throw new Error(
            data.error || "AI processing failed."
          );
        }

        setOutputText(data.result);
        setVersions(v => [data.result, ...v].slice(0, 10));
      }
    } catch (error: any) {
      setErrorMessage(error?.message || "Processing failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!outputText) return;

    await navigator.clipboard.writeText(outputText);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleExport = async (format: "txt" | "pdf" | "docx") => {
    if (!outputText.trim()) return;
    try {
      const filename = `NOAH-Commerce-${selectedTool}-${Date.now()}`;
      let blob: Blob;
      if (format === "pdf") {
        const pdf = new jsPDF({ unit: "mm", format: "a4" });
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);
        let y = 22;
        for (const paragraph of outputText.split(/\r?\n/)) {
          const lines: string[] = pdf.splitTextToSize(paragraph || " ", 170);
          for (const line of lines) {
            if (y > 275) { pdf.addPage(); y = 22; }
            pdf.text(line, 20, y);
            y += 5.5;
          }
        }
        blob = pdf.output("blob");
      } else if (format === "docx") {
        const doc = new Document({ sections: [{ children: outputText.split(/\r?\n/).map(line => new Paragraph({ children: [new TextRun(line)], spacing: { after: 120 } })) }] });
        blob = await Packer.toBlob(doc);
      } else {
        blob = new Blob([outputText], { type: "text/plain;charset=utf-8" });
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${filename}.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Export failed. Please try again.");
    }
  };

  const busy = isProcessing || isReadingFile;
  const action = "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--studio-accent)] hover:bg-slate-100 disabled:opacity-40 transition-colors";
  const field = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-[var(--studio-accent)]";
  const words = (value: string) => value.trim() ? value.trim().split(/\s+/).length : 0;
  const [historyOpen, setHistoryOpen] = useState(false);
  const studioIcons = [PenLine, Sparkles, Music2, Youtube, Film, Image, Megaphone];
  const studioColors = ["#315d91", "#16794b", "#6242a6", "#a33c67", "#375b88", "#7952a1", "#326d78"];
  const accent = studioColors[studio + 1];
  const activeName = studio < 0 ? String((contentTypes.find(c => c.id === selectedContentType) as {label?:string;name?:string} | undefined)?.label || (contentTypes.find(c => c.id === selectedContentType) as {name?:string} | undefined)?.name || selectedContentType) : creativeWorkflows[studio].name;
  return (
    <main className="min-h-screen bg-[#e5f1fb] text-[#20263e]">
      <div className="mx-auto max-w-[1320px] px-4 py-7 sm:px-8 lg:py-10">
        <header className="relative isolate overflow-hidden rounded-[28px] bg-[#34215d] px-7 py-9 text-white sm:px-12 sm:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-36 h-[440px] w-[440px] rounded-full border-[70px] border-[#7054a8] opacity-40" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-52 right-24 h-[380px] w-[380px] rounded-full bg-[#516fa8] opacity-40" />
          <div className="relative max-w-2xl"><p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.22em] text-[#d4c7f5]"><Sparkles size={16}/> NOAH Commerce / Creative studio</p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Create. Publish. Promote.</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-[#e1d9f3]">Develop your next song, video, visual identity or marketing campaign in one creative workspace.</p>
          <a href="/contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#34215d] hover:bg-[#e9e0fa]">Request custom production <ArrowRight size={16}/></a></div>
        </header>
        <div className="mt-7 grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="rounded-2xl bg-[#d7e7f7] p-3 shadow-sm" aria-label="Content types and studios">
            <h2 className="px-3 py-3 text-sm font-semibold text-slate-700">Content types & studios</h2>
            <div className="space-y-2">
              {creativeWorkflows.map((item,i)=>{const Icon=studioIcons[i+1];const active=studio===i;return <button key={item.name} disabled={busy} aria-pressed={active} onClick={()=>{setStudio(i);setDetails({});setBrief("");setErrorMessage("");}} style={{backgroundColor:studioColors[i+1],outlineColor:studioColors[i+1]}} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-white transition-opacity hover:opacity-100 ${active?"outline outline-2 outline-offset-2 shadow-md":"opacity-85"}`}><Icon size={20} className="shrink-0"/><span className="flex-1 text-sm font-semibold">{item.name}<small className="ml-2 opacity-80">Pro</small></span>{active&&<CheckCircle size={17}/>}</button>})}
              <div className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-slate-600">Writing & documents</div>
              {contentTypes.map(c=>{const active=studio<0&&selectedContentType===c.id;return <button key={c.id} disabled={busy} aria-pressed={active} onClick={()=>{setStudio(-1);setSelectedContentType(c.id);setDetails({});setBrief("");setErrorMessage("");}} style={active?{backgroundColor:studioColors[0]}:undefined} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium ${active?"text-white shadow-sm":"bg-white/65 text-[#315d91] hover:bg-white"}`}><PenLine size={16} className="shrink-0"/><span className="flex-1">{String((c as {label?:string;name?:string}).label || (c as {name?:string}).name || c.id)}</span>{active&&<CheckCircle size={16}/>}</button>})}
            </div>
          </aside>
          <div className="min-w-0" style={{"--studio-accent":accent} as React.CSSProperties}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold" style={{color:accent}}>{activeName}</span><div className="flex gap-2"><button onClick={()=>setHistoryOpen(!historyOpen)} className={action}><FileText size={16}/> History ({versions.length})</button><button disabled={busy} onClick={()=>{if ((!inputText&&!outputText)||window.confirm("Clear this workspace and its history?")) handleResetAll();}} className={action}>New project</button></div></div>
        {historyOpen && <section className="mb-5 rounded-xl bg-[#d6e5f5] p-5"><h2 className="font-semibold">Session history</h2>{!versions.length&&<p className="mt-2 text-sm text-slate-500">No generated versions yet.</p>}{versions.map((v,i)=><div key={i} className="flex items-center gap-4 border-b border-slate-300 py-3"><span className="text-xs">V{versions.length-i}</span><p className="flex-1 truncate text-sm">{v}</p><button disabled={busy} className={action} onClick={()=>{setOutputText(v);setHistoryOpen(false);}}>Restore</button></div>)}</section>}
        <section className="overflow-hidden rounded-2xl bg-[#f8fbff] shadow-[0_16px_50px_rgba(70,55,140,.09)]">
          <div style={{backgroundColor:accent}} className="px-5 py-5 text-white sm:px-7"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-base font-semibold tracking-tight">{activeName}</h2><span className="text-xs text-white/90">{studio<0?"AI writing & editing":creativeWorkflows[studio].description}</span></div></div>
          <fieldset disabled={busy} className="border-b border-slate-200 px-5 py-5 sm:px-7">
            <div className="grid gap-4">
              {studio >= 0 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {(serviceFields[creativeWorkflows[studio].name.toLowerCase()] || []).map(name => (
                    <label key={name} className="block text-sm font-medium">
                      {name}
                      <input
                        className={field}
                        value={details[name] || ""}
                        maxLength={250}
                        placeholder={`Enter ${name.toLowerCase()}`}
                        onChange={e => setDetails(previous => ({
                          ...previous,
                          [name]: e.target.value
                        }))}
                      />
                    </label>
                  ))}
                </div>
              )}

              <div>{studio<0&&selectedTool==="tone"?<ToneSelector tones={tones} selectedTone={selectedTone} onSelect={setSelectedTone}/>:studio<0&&selectedTool==="translate"?<LanguageSelector languages={languages} selectedLanguage={selectedLanguage} onSelect={setSelectedLanguage}/>:<><label htmlFor="brief" className="mb-2 block text-xs font-semibold text-[var(--studio-accent)]">Creative direction <span className="font-normal text-slate-500">(optional)</span></label><input id="brief" value={brief} maxLength={2000} onChange={e=>setBrief(e.target.value)} placeholder="Audience, objective or brand voice" className={field}/></>}</div>
            </div>
            <div className={`${studio>=0?"hidden":"mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6"}`}>{tools.map(t=><button key={t.id} type="button" aria-pressed={selectedTool===t.id} onClick={()=>setSelectedTool(t.id)} className={`flex items-center justify-center gap-2 rounded-lg border px-2 py-3 text-sm font-medium transition-colors ${selectedTool===t.id?"border-transparent bg-[var(--studio-accent)] text-white shadow-sm":"border-slate-200 bg-[#f8f6ff] text-violet-800 hover:border-violet-300"}`}><t.icon size={16}/><span>{t.label}<small className="block text-[10px]">{["rewrite","grammar"].includes(t.id)?"Free / Pro":"Pro"}</small></span></button>)}</div>
          </fieldset>
          <div className="grid md:grid-cols-2">
            <section className="min-w-0 border-b border-slate-200 md:border-b-0 md:border-r">
              <div className="flex min-h-[64px] flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5"><div><label htmlFor="source" className="block text-sm font-semibold">{studio<0?`${activeName} — source text`:["Product details, price & audience", "Song idea & theme","Video topic & audience","Video concept","Artwork brief","Campaign brief"][studio]}</label><span className="text-xs text-slate-500">Your draft or source material</span></div><label className={`${action} cursor-pointer`}><Upload size={16}/> Import<input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt,.md,.jpg,.jpeg,.png" onChange={handleFileUpload} disabled={busy} className="sr-only"/></label></div>
              {uploadedFile&&<div className="flex items-center justify-between gap-2 bg-violet-50 px-5 py-2 text-xs text-violet-800"><span className="truncate">{uploadedFile.name}</span><button disabled={busy} onClick={clearUploadedFile} aria-label="Remove imported file"><X size={15}/></button></div>}
              <textarea id="source" value={inputText} onChange={e=>setInputText(e.target.value)} maxLength={MAX_TEXT_LENGTH} disabled={busy} placeholder={studio<0?"Start with an idea, paste your content or import a document…":"Describe your project, audience, genre, brand and desired outcome…"} className="block min-h-[260px] w-full resize-y bg-[#f8fbff] px-6 py-6 text-[15px] leading-7 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-[var(--studio-accent)]"/>
              <div className="flex justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-500"><span>{words(inputText)} words</span><span>{requestText.length.toLocaleString()} / {requestLimit.toLocaleString()} request characters</span></div>
            </section>
            <section className="min-w-0 bg-[#f0f5fb]">
              <div className="flex min-h-[64px] flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5"><div><label htmlFor="result" className="block text-sm font-semibold text-[var(--studio-accent)]">{studio<0?`${tools.find(t => t.id === selectedTool)?.label} result`:["Complete product launch package", "Lyrics & arrangement","YouTube package","Script & storyboard","Artwork concepts","Marketing campaign"][studio]}</label><span className="text-xs text-slate-500">Review and edit your result</span></div><div className="flex"><button className={action} disabled={!outputText||busy} onClick={handleCopy}><Copy size={15}/>{copied?"Copied":"Copy"}</button><label className={action}><Download size={15}/><select aria-label="Export format" className="bg-transparent outline-none" disabled={!outputText.trim()||busy} value="" onChange={e=>{const format=e.target.value; if(format==="pdf"||format==="docx"||format==="txt") void handleExport(format);}}><option value="" disabled>Export</option><option value="pdf">PDF (.pdf)</option><option value="docx">Word (.docx)</option><option value="txt">Text (.txt)</option></select></label></div></div>
              <textarea id="result" value={outputText} disabled={busy} onChange={e=>setOutputText(e.target.value)} placeholder={isProcessing?"Generating your content…":"Your generated content will appear here, ready to edit and export."} className="block min-h-[260px] w-full resize-y bg-transparent px-6 py-6 text-[15px] leading-7 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-[var(--studio-accent)]"/>
              <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-500"><span>{words(outputText)} words</span><button disabled={busy||!outputText} className="font-medium text-[var(--studio-accent)] disabled:opacity-40" onClick={()=>{setInputText(outputText.slice(0,MAX_TEXT_LENGTH));setUploadedFile(null);}}>Use as source</button></div>
            </section>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-[#dce9f7] px-5 py-5 sm:px-7"><p className="text-xs text-slate-500">{isReadingFile?"Reading document…":isProcessing?"Processing your content…":"Review AI-generated content before publishing."}</p><button onClick={handleProcess} disabled={busy||!hasContent||requestText.length>requestLimit} className="inline-flex min-w-[190px] items-center justify-center gap-3 rounded-lg bg-[var(--studio-accent)] px-6 py-3 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(109,40,217,.2)] hover:brightness-90 disabled:opacity-50">{busy?<Loader2 size={17} className="animate-spin"/>:<ArrowRight size={17}/>} {busy?"Processing…":studio<0&&selectedTool==="translate"?"Translate content":studio>=0?["Generate launch kit", "Generate lyrics","Generate YouTube package","Generate storyboard","Generate art concepts","Generate campaign"][studio]:`${tools.find(t => t.id === selectedTool)?.label} content`}</button></div>
          {errorMessage&&<p role="alert" className="border-t border-red-100 bg-red-50 px-5 py-3 text-sm text-red-800 break-words">{errorMessage}</p>}
        </section>
        {studio>=0 && creativeWorkflows[studio].name.toLowerCase()==="artwork direction" && <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="bg-[var(--studio-accent)] px-6 py-4 text-white font-semibold">Cover & thumbnail maker</div>
          <div className="grid gap-6 p-6 md:grid-cols-2"><div className="space-y-3">
            <label className="block text-sm font-medium">Format<select className={field} value={artFormat} onChange={e=>setArtFormat(e.target.value)}><option value="square">Album cover · 3000 × 3000</option><option value="wide">YouTube thumbnail · 1280 × 720</option></select></label>
            <label className="block text-sm font-medium">Title<input className={field} value={artTitle} maxLength={100} onChange={e=>setArtTitle(e.target.value)}/></label>
            <label className="block text-sm font-medium">Artist or subtitle<input className={field} value={artSubtitle} maxLength={100} onChange={e=>setArtSubtitle(e.target.value)}/></label>
            <label className="block text-sm font-medium">Background image (optional)<input className={field} type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setArtImage(e.target.files?.[0]||null)}/></label>
            <button disabled={!artTitle.trim()||artBusy} onClick={()=>void renderArtwork()} className="rounded-lg bg-[var(--studio-accent)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{artBusy?"Rendering…":"Render artwork"}</button>
            {artError&&<p role="alert" className="text-sm text-red-700">{artError}</p>}
          </div><div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-violet-50 p-4">{artPreview?<><img src={artPreview} alt="Rendered cover artwork" className="max-h-96 w-auto max-w-full object-contain"/><a href={artPreview} download="NOAH-Commerce-artwork.png" className="font-semibold text-[var(--studio-accent)]">Download PNG</a></>:<p className="text-sm text-slate-600">Render your title and background to create a downloadable image.</p>}</div></div>
        </section>
        }
          </div>
        </div>
        <p className="mt-6 text-right text-xs text-slate-500">Powered by SonicResume Group</p>
      </div>
    </main>
  );
}