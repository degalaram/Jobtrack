import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileSearch, Sparkles, Wand2, FileText, Briefcase, Upload, FileUp, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAnalyzeResume } from "@/hooks/use-resume";
import { AnalysisView } from "@/components/AnalysisView";
import { Input } from "@/components/ui/input";

export default function Home() {
  const { toast } = useToast();
  const analyzeMutation = useAnalyzeResume();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload-resume", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      setResumeText(data.text);
      toast({
        title: "Resume Uploaded",
        description: "Your resume text has been extracted and filled below.",
      });
    } catch (err) {
      toast({
        title: "Upload Failed",
        description: "Could not extract text from the file. Please paste it manually.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleAnalyze = () => {
    if (!jobDescription.trim() || (!resumeText.trim() && !fileName)) {
      toast({
        title: "Missing Information",
        description: "Please provide a Job Description and either upload a resume or paste your resume text.",
        variant: "destructive"
      });
      return;
    }
    
    analyzeMutation.mutate({ jobDescription, resumeText });
  };

  const handleApplyOptimization = (oldText: string, newText: string) => {
    // Attempt to replace exact text
    if (resumeText.includes(oldText)) {
      setResumeText(prev => prev.replace(oldText, newText));
      toast({
        title: "Resume Updated!",
        description: "Click 'Analyze My Resume' again to see your improved score.",
        className: "bg-emerald-50 text-emerald-900 border-emerald-200"
      });
    } else {
      // If the user modified the textarea in the meantime, exact match might fail
      toast({
        title: "Text replaced manually",
        description: "We couldn't find the exact original text, so we copied the optimized text to your clipboard. Please paste it manually.",
        variant: "destructive"
      });
      navigator.clipboard.writeText(newText);
    }
  };

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/20">
      {/* Decorative Background Gradients */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        {/* Header */}
        <header className="mb-8 md:mb-12 text-center md:text-left flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight flex items-center justify-center md:justify-start gap-3 text-foreground">
              <div className="p-3 bg-gradient-to-br from-primary to-indigo-600 rounded-2xl shadow-lg shadow-primary/20 text-white">
                <FileSearch className="w-8 h-8" />
              </div>
              Resume<span className="text-primary">AI</span>
            </h1>
            <p className="mt-2 text-muted-foreground text-lg font-medium">Optimize your resume for ATS systems in seconds.</p>
          </div>
        </header>

        {/* Main Grid */}
        <main className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Inputs */}
          <motion.div 
            className="xl:col-span-5 space-y-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-card rounded-3xl p-6 md:p-8 shadow-xl shadow-black/5 border border-border/50">
              
              <div className="space-y-6">
                {/* JD Input */}
                <div className="space-y-3">
                  <Label htmlFor="jd" className="text-base font-semibold flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-primary" /> Target Job Description
                  </Label>
                  <Textarea 
                    id="jd" 
                    placeholder="Paste the full job description here..." 
                    className="min-h-[200px] resize-y bg-background border-border/60 focus:border-primary focus:ring-primary/20 transition-all font-sans text-sm"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                </div>

                {/* Resume Input */}
                <div className="space-y-4">
                  <div className="space-y-3">
                    <Label className="text-base font-semibold flex items-center gap-2">
                      <FileUp className="w-4 h-4 text-primary" /> Upload Resume (PDF/Image/Docx)
                    </Label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="group cursor-pointer border-2 border-dashed border-border/60 hover:border-primary/50 hover:bg-primary/5 rounded-2xl p-4 transition-all flex flex-col items-center justify-center gap-2 relative overflow-hidden"
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        accept=".pdf,.png,.jpg,.jpeg,.docx"
                        onChange={handleFileUpload}
                      />
                      {isUploading ? (
                        <div className="flex items-center gap-2 text-primary animate-pulse">
                          <Wand2 className="w-5 h-5 animate-spin" />
                          <span className="font-medium text-sm">Processing file...</span>
                        </div>
                      ) : fileName ? (
                        <div className="flex items-center gap-2 text-emerald-600">
                          <CheckCircle2 className="w-5 h-5" />
                          <span className="font-medium text-sm truncate max-w-[200px]">{fileName}</span>
                        </div>
                      ) : (
                        <>
                          <div className="p-2 bg-primary/10 rounded-xl text-primary group-hover:scale-110 transition-transform">
                            <Upload className="w-5 h-5" />
                          </div>
                          <span className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
                            Click to upload or drag and drop
                          </span>
                          <span className="text-[10px] text-muted-foreground/60">
                            Supports PDF, Image, Docx
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="resume" className="text-base font-semibold flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" /> Resume Text (Optional if file uploaded)
                    </Label>
                    <Textarea 
                      id="resume" 
                      placeholder="Paste your current resume content here..." 
                      className="min-h-[250px] resize-y bg-background border-border/60 focus:border-primary focus:ring-primary/20 transition-all font-mono text-xs leading-relaxed"
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                    />
                  </div>
                </div>

                {/* Analyze Action */}
                <Button 
                  size="lg"
                  className="w-full text-lg h-14 rounded-xl bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 text-white shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5"
                  onClick={handleAnalyze}
                  disabled={analyzeMutation.isPending}
                >
                  {analyzeMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}>
                        <Wand2 className="w-6 h-6" />
                      </motion.div>
                      Analyzing Match...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2 font-bold tracking-wide">
                      <Sparkles className="w-6 h-6" /> Analyze My Resume
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Results */}
          <div className="xl:col-span-7">
            <AnimatePresence mode="wait">
              {analyzeMutation.data ? (
                <AnalysisView 
                  key="results"
                  result={analyzeMutation.data}
                  jobDescription={jobDescription}
                  resumeText={resumeText}
                  onApplyOptimization={handleApplyOptimization}
                />
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full min-h-[600px] bg-card/50 backdrop-blur-sm rounded-3xl border-2 border-dashed border-border flex flex-col items-center justify-center p-12 text-center"
                >
                  <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary">
                    <FileSearch className="w-12 h-12" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 font-display">Awaiting Input</h3>
                  <p className="text-muted-foreground max-w-md text-balance text-lg">
                    Paste your target job description and current resume on the left, then click analyze to see your ATS match score and get actionable optimization tips.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </main>
      </div>
    </div>
  );
}
