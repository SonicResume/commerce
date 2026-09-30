
import { useState, useEffect, useRef } from "react";
import {
  RefreshCw,
  Expand,
  FileText,
  CheckCircle,
  MessageSquare,
  Languages,
  Copy,
  ArrowRight,
  Upload,
  File,
  X,
  Download,
  Trash2,
  Loader2,
  Hourglass,
  Heart,
} from "lucide-react";

import { ToolButton } from "@/react-app/components/ToolButton";
import { ToneSelector } from "@/react-app/components/ToneSelector";
import { LanguageSelector } from "@/react-app/components/LanguageSelector";
import {
  ContentTypeSelector,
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
    description: "Improve product description",
  },
  {
    id: "expand" as Tool,
    label: "Expand",
    icon: Expand,
    description: "Add more product details",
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
    description: "Adjust tone (luxury, casual)",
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

export default function ToolPage() {
  const [selectedTool, setSelectedTool] = useState<Tool>("rewrite");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");

  // Separate loading states:
  // - isReadingFile = extracting uploaded document
  // - isProcessing = user explicitly clicked Generate/Translate
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [selectedTone, setSelectedTone] = useState(tones[0]);
  const [selectedLanguage, setSelectedLanguage] = useState(languages[0]);
  const [selectedContentType, setSelectedContentType] = useState(
    contentTypes[0].id
  );

  const [copied, setCopied] = useState(false);

  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const apiUrl = import.meta.env.VITE_API_URL;

  /*
   * FILE UPLOAD
   *
   * IMPORTANT:
   * Uploading a file NEVER starts AI generation.
   *
   * It only:
   * 1. Reads/extracts the file
   * 2. Displays the filename
   * 3. Places extracted content into Source Text
   */
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      alert("File is too large. Maximum file size is 10MB.");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setUploadedFile({
      name: file.name,
      size: file.size,
    });

    setOutputText("");
    setCopied(false);

    /*
     * TXT / MD
     *
     * Read locally.
     * No backend.
     * No AI.
     */
    if (
      file.type === "text/plain" ||
      file.name.toLowerCase().endsWith(".txt") ||
      file.name.toLowerCase().endsWith(".md")
    ) {
      try {
        const text = await file.text();

        setInputText(text);
      } catch (error) {
        console.error("FILE READ ERROR:", error);

        setUploadedFile(null);
        setInputText("");

        alert("Could not read this file.");

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }

      return;
    }

    /*
     * PDF / IMAGE
     *
     * Send ONLY to extraction/OCR endpoint.
     *
     * This does NOT generate, optimize,
     * translate, summarize, or modify the content.
     */
    if (
      file.type === "application/pdf" ||
      file.type === "image/png" ||
      file.type === "image/jpeg" ||
      file.type === "image/jpg" ||
      file.name.toLowerCase().endsWith(".pdf") ||
      file.name.toLowerCase().endsWith(".png") ||
      file.name.toLowerCase().endsWith(".jpg") ||
      file.name.toLowerCase().endsWith(".jpeg")
    ) {
      setIsReadingFile(true);

      try {
        const formData = new FormData();

        formData.append("file", file);

        const response = await fetch(
          `${apiUrl}/api/extract`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (!response.ok) {
          const errorText = await response.text();

          throw new Error(
            errorText || "Document extraction failed."
          );
        }

        const data = await response.json();

        if (
          !data.extractedText ||
          typeof data.extractedText !== "string"
        ) {
          throw new Error(
            "No readable text was found in this document."
          );
        }

        /*
         * IMPORTANT:
         * This is the ONLY thing that happens after extraction.
         *
         * Put extracted text into Source Text.
         * Do NOT call handleProcess().
         */
        setInputText(data.extractedText);

      } catch (error: any) {
        console.error("DOCUMENT EXTRACTION ERROR:", error);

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

      return;
    }

    /*
     * Unsupported file
     */
    setUploadedFile(null);
    setInputText("");

    alert(
      "Unsupported file type. Please upload PDF, TXT, MD, JPG, JPEG, or PNG."
    );

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const clearUploadedFile = () => {
    setUploadedFile(null);
    setInputText("");
    setOutputText("");
    setCopied(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleResetAll = () => {
    setInputText("");
    setOutputText("");
    setUploadedFile(null);
    setCopied(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    const link = document.createElement("link");

    link.href =
      "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&display=swap";

    link.rel = "stylesheet";

    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  /*
   * AI PROCESSING
   *
   * This function ONLY runs when the user
   * explicitly clicks the main action button.
   */
  const handleProcess = async () => {
    if (!inputText.trim()) return;

    setIsProcessing(true);
    setOutputText("");
    setCopied(false);

    try {
      /*
       * TRANSLATION
       *
       * Explicit user action required.
       */
      if (selectedTool === "translate") {
        if (inputText.length > 50000) {
          throw new Error(
            "Document is too large. Maximum supported text is 50,000 characters."
          );
        }

        const response = await fetch(
          `${apiUrl}/api/translate`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text: inputText,
              targetLang: selectedLanguage,
            }),
          }
        );

        if (!response.ok) {
          const errorText = await response.text();

          throw new Error(
            errorText || "Translation failed."
          );
        }

        const data = await response.json();

        if (
          !data.translation ||
          typeof data.translation !== "string"
        ) {
          throw new Error(
            "The translation service returned no translation."
          );
        }

        setOutputText(data.translation);

        return;
      }

      /*
       * ALL OTHER AI TOOLS
       */
      if (inputText.length > 10000) {
        throw new Error(
          "Text too long. Maximum is 10,000 characters."
        );
      }

      const response = await fetch(
        `${apiUrl}/api/ai`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: inputText,
            tool: selectedTool,
            tone:
              selectedTool === "tone"
                ? selectedTone
                : undefined,
            contentType: selectedContentType,
            email: "guest",
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
          errorText || "Processing failed."
        );
      }

      const data = await response.json();

      if (!data.result) {
        throw new Error(
          "The AI service returned no result."
        );
      }

      setOutputText(data.result);

    } catch (error: any) {
      console.error("PROCESSING ERROR:", error);

      setOutputText(
        error?.message ||
          "Processing failed. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!outputText) return;

    try {
      await navigator.clipboard.writeText(outputText);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("COPY ERROR:", error);
    }
  };

  const handleExport = () => {
    if (!outputText) return;

    const blob = new Blob(
      [outputText],
      {
        type: "text/plain;charset=utf-8",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      `NOAH-Commerce-${selectedTool}-${Date.now()}.txt`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-sky-50 p-6 text-slate-900 transition-colors duration-300">
      <main className="max-w-6xl mx-auto space-y-6">

        <ContentTypeSelector
          selectedType={selectedContentType}
          onSelect={setSelectedContentType}
        />

        {/* TOOL SELECTOR */}
        <div className="bg-white/80 backdrop-blur border border-sky-100 rounded-2xl p-5 shadow-sm">
          <h2 className="text-xs font-semibold text-sky-600 mb-3 uppercase tracking-wider">
            Select a tool
          </h2>

          <div className="flex flex-wrap gap-2">
            {tools.map((tool) => (
              <ToolButton
                key={tool.id}
                tool={tool}
                isSelected={selectedTool === tool.id}
                onClick={() => {
                  setSelectedTool(tool.id);
                  setOutputText("");
                  setCopied(false);
                }}
              />
            ))}
          </div>
        </div>

        {/* TONE SELECTOR */}
        {selectedTool === "tone" && (
          <div className="bg-white/80 backdrop-blur border border-sky-100 rounded-2xl p-5 shadow-sm">
            <ToneSelector
              tones={tones}
              selectedTone={selectedTone}
              onSelect={setSelectedTone}
            />
          </div>
        )}

        {/* LANGUAGE SELECTOR */}
        {selectedTool === "translate" && (
          <div className="bg-white/80 backdrop-blur border border-sky-100 rounded-2xl p-5 shadow-sm">
            <LanguageSelector
              languages={languages}
              selectedLanguage={selectedLanguage}
              onSelect={setSelectedLanguage}
            />
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">

          {/* INPUT PANEL */}
          <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">

            <div>

              <div className="flex items-center justify-between mb-2">

                <label className="text-sm font-medium text-slate-700">
                  Source Text
                </label>

                <div className="flex items-center gap-2">

                  {uploadedFile && (
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-sky-100 text-sky-800 rounded text-xs">

                      <File className="w-3 h-3" />

                      <span className="truncate max-w-[150px]">
                        {uploadedFile.name}
                      </span>

                      <button
                        onClick={clearUploadedFile}
                        className="hover:text-red-500 ml-1"
                        type="button"
                        title="Remove uploaded file"
                      >
                        <X className="w-3 h-3" />
                      </button>

                    </div>
                  )}

                  <span className="text-xs text-slate-400">
                    {inputText.length} chars
                  </span>

                </div>

              </div>

              {/* SOURCE TEXT */}
              <textarea
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);

                  /*
                   * If the user manually edits the extracted
                   * text, the file is still shown as uploaded.
                   * No AI action happens automatically.
                   */
                }}
                placeholder={
                  selectedTool === "translate"
                    ? "Upload a document or paste text to translate..."
                    : "Upload a document or paste your product details here..."
                }
                className="w-full h-64 p-3 bg-sky-50/30 border border-sky-100 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition-all text-sm"
              />

            </div>

            {/* ACTIONS */}
            <div className="flex items-center gap-2 pt-2">

              {/* MAIN USER ACTION */}
              <button
                onClick={handleProcess}
                disabled={
                  isProcessing ||
                  isReadingFile ||
                  !inputText.trim()
                }
                className="flex-1 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl py-2.5 font-medium flex items-center justify-center gap-2 transition-all shadow-sm text-sm"
              >
                {isProcessing
                  ? selectedTool === "translate"
                    ? "Translating..."
                    : "Generating..."
                  : selectedTool === "translate"
                    ? "Translate Document"
                    : "Generate Optimization"}

                <ArrowRight className="w-4 h-4" />
              </button>

              {/* CLEAR */}
              <button
                onClick={handleResetAll}
                title="Clear all fields"
                type="button"
                disabled={isProcessing || isReadingFile}
                className="p-2.5 border border-sky-200 hover:bg-sky-100/50 disabled:opacity-50 text-slate-600 hover:text-slate-900 rounded-xl transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              {/* UPLOAD */}
              <label
                className={`p-2.5 border border-sky-200 hover:bg-sky-100/50 text-slate-600 hover:text-slate-900 rounded-xl transition-all cursor-pointer ${
                  isReadingFile || isProcessing
                    ? "opacity-50 pointer-events-none"
                    : ""
                }`}
                title="Upload document"
              >
                <Upload className="w-4 h-4" />

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  disabled={isReadingFile || isProcessing}
                  accept=".pdf,.txt,.md,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg,text/plain,text/markdown"
                  className="hidden"
                />
              </label>

            </div>

            {/* FILE STATUS */}
            {isReadingFile ? (
              <div className="flex items-center gap-2 text-xs text-sky-600">

                <Loader2 className="w-3.5 h-3.5 animate-spin" />

                <span>
                  Reading document... Your file will appear in Source Text when ready.
                </span>

              </div>
            ) : uploadedFile ? (
              <p className="text-[10px] text-slate-400">
                File loaded. Review or edit the Source Text, then choose a tool and click the action button.
              </p>
            ) : (
              <p className="text-[10px] text-slate-400">
                Supports PDF, TXT, MD, JPG and PNG up to 10MB.
              </p>
            )}

          </div>

          {/* OUTPUT PANEL */}
          <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between relative overflow-hidden">

            <div>

              <div className="flex items-center justify-between mb-2">

                <label className="text-sm font-medium text-slate-700">
                  {selectedTool === "translate"
                    ? "Translated Results"
                    : "Optimized Results"}
                </label>

                {outputText && (
                  <div className="flex gap-1">

                    <button
                      onClick={handleCopy}
                      type="button"
                      className="p-1.5 hover:bg-sky-50 rounded text-slate-500 hover:text-sky-600 transition-all"
                      title="Copy text"
                    >
                      {copied ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      onClick={handleExport}
                      type="button"
                      className="p-1.5 hover:bg-sky-50 rounded text-slate-500 hover:text-sky-600 transition-all"
                      title="Download text"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                  </div>
                )}

              </div>

              {/* OUTPUT */}
              {isProcessing ? (

                <div className="w-full h-64 flex flex-col items-center justify-center bg-sky-50/20 border border-dashed border-sky-200 rounded-xl space-y-4">

                  <div className="flex items-center gap-4 text-sky-500">

                    <Loader2 className="w-6 h-6 animate-spin" />

                    <Hourglass className="w-6 h-6 animate-bounce" />

                    <Heart className="w-6 h-6 animate-pulse text-red-400" />

                  </div>

                  <p className="text-xs font-medium text-sky-600 animate-pulse tracking-wide">
                    {selectedTool === "translate"
                      ? "Translating your document..."
                      : "Generating your optimized content..."}
                  </p>

                </div>

              ) : (

                <textarea
                  readOnly
                  value={outputText}
                  placeholder={
                    selectedTool === "translate"
                      ? "Your translated document will appear here after you click Translate Document..."
                      : "Your generated content will appear here after you click Generate Optimization..."
                  }
                  className="w-full h-64 p-3 bg-slate-50/50 border border-slate-100 rounded-xl resize-none focus:outline-none text-sm text-slate-700"
                />

              )}

            </div>

            <div className="text-[10px] text-slate-400 text-right pt-2 italic">
              Powered by NOAH Commerce Engine
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
