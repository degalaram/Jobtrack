import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, Lightbulb, Sparkles, Copy, Check, ArrowRight } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ScoreRing } from "./ScoreRing";
import { useOptimizeSection } from "@/hooks/use-resume";
import type { AnalysisResult } from "@shared/schema";

interface AnalysisViewProps {
  result: AnalysisResult;
  jobDescription: string;
  resumeText: string;
  onApplyOptimization: (oldText: string, newText: string) => void;
}

export function AnalysisView({ result, jobDescription, resumeText, onApplyOptimization }: AnalysisViewProps) {
  const { toast } = useToast();
  const optimizeMutation = useOptimizeSection();
  
  // Modify Tab State
  const [sectionName, setSectionName] = useState("");
  const [sectionContent, setSectionContent] = useState("");
  const [copied, setCopied] = useState(false);

  const handleOptimize = () => {
    if (!sectionName || !sectionContent) {
      toast({ title: "Validation Error", description: "Please provide a section name and content.", variant: "destructive" });
      return;
    }
    optimizeMutation.mutate({
      jobDescription,
      resumeText,
      sectionName,
      sectionContent
    });
  };

  const handleApply = () => {
    if (optimizeMutation.data) {
      onApplyOptimization(sectionContent, optimizeMutation.data.optimizedContent);
    }
  };

  const copyToClipboard = () => {
    if (optimizeMutation.data) {
      navigator.clipboard.writeText(optimizeMutation.data.optimizedContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Copied!", description: "Optimized text copied to clipboard." });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="show"
      variants={containerVariants}
    >
      {/* Top Score Header */}
      <motion.div variants={itemVariants} className="bg-card rounded-2xl p-8 shadow-xl border border-border/50 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/10 transition-colors" />
        
        <div className="flex flex-col md:flex-row gap-8 items-center relative z-10">
          <ScoreRing score={result.score} />
          
          <div className="flex-1 min-w-0 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-4">
              <h2 className="text-3xl font-black tracking-tight">ATS Match Score</h2>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 border border-primary/10">
                <span className="text-[10px] font-black uppercase tracking-tighter text-primary/60">Match Accuracy</span>
                <span className="text-xs font-bold text-primary">100% Honest</span>
              </div>
              {result.score >= 80 ? (
                <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white border-none px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Highly Competitive
                </Badge>
              ) : result.score >= 50 ? (
                <Badge className="bg-amber-500 hover:bg-amber-600 text-white border-none px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  <AlertCircle className="w-3.5 h-3.5 mr-1.5" /> Average Match
                </Badge>
              ) : (
                <Badge className="bg-destructive hover:bg-destructive/90 text-white border-none px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  <AlertCircle className="w-3.5 h-3.5 mr-1.5" /> Low Match
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="space-y-1">
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Skills Coverage</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(result.matchedSkillsCount || result.matchedSkills.length) / (result.totalSkills || result.extractedJdSkills.length) * 100}%` }}
                      className="h-full bg-primary"
                    />
                  </div>
                  <span className="text-sm font-bold tabular-nums">
                    {result.matchedSkillsCount || result.matchedSkills.length}/{result.totalSkills || result.extractedJdSkills.length}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Responsibilities Match</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(result.matchedResponsibilitiesCount || result.matchedResponsibilities.length) / (result.totalResponsibilities || result.extractedJdResponsibilities.length) * 100}%` }}
                      className="h-full bg-indigo-500"
                    />
                  </div>
                  <span className="text-sm font-bold tabular-nums">
                    {result.matchedResponsibilitiesCount || result.matchedResponsibilities.length}/{result.totalResponsibilities || result.extractedJdResponsibilities.length}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-muted-foreground text-sm font-medium leading-relaxed italic border-l-2 border-primary/20 pl-4">
              "To increase the score, add the missing items shown below and re-run analysis using your <span className="text-primary font-bold uppercase">updated</span> resume text."
            </p>
          </div>
        </div>
      </motion.div>

      {/* Detail Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs defaultValue="missing" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-muted/50 p-1 rounded-xl">
            <TabsTrigger value="missing" className="rounded-lg data-[state=active]:shadow-sm">Missing</TabsTrigger>
            <TabsTrigger value="strong" className="rounded-lg data-[state=active]:shadow-sm">Strong</TabsTrigger>
            <TabsTrigger value="tips" className="rounded-lg data-[state=active]:shadow-sm">Tips</TabsTrigger>
            <TabsTrigger value="modify" className="rounded-lg data-[state=active]:shadow-sm text-primary font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Modify
            </TabsTrigger>
          </TabsList>
          
          <div className="mt-4 bg-card rounded-2xl p-1 shadow-lg border border-border/50 min-h-[400px]">
            {/* MISSING TAB */}
            <TabsContent value="missing" className="p-4 md:p-6 space-y-6 m-0">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2 mb-3 text-destructive">
                  <AlertCircle className="w-5 h-5" /> Missing Keywords & Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.missingSkills.length > 0 || result.missingKeywords.length > 0 ? (
                    [...new Set([...result.missingSkills, ...result.missingKeywords])].map(skill => (
                      <Badge key={skill} variant="outline" className="px-3 py-1.5 border-red-200 bg-red-50 text-red-700">
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">Great job! No major keywords missing.</p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold flex items-center gap-2 mb-3 text-destructive">
                  <AlertCircle className="w-5 h-5" /> Missing Responsibilities
                </h3>
                <ul className="space-y-2">
                  {result.missingResponsibilities.length > 0 ? (
                    result.missingResponsibilities.map((resp, i) => (
                      <li key={i} className="text-sm p-3 bg-red-50/50 text-red-900 rounded-lg border border-red-100 flex items-start gap-3">
                        <ArrowRight className="w-4 h-4 mt-0.5 text-red-400 shrink-0" />
                        <span>{resp}</span>
                      </li>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">You've covered all the core responsibilities!</p>
                  )}
                </ul>
              </div>
            </TabsContent>

            {/* STRONG TAB */}
            <TabsContent value="strong" className="p-4 md:p-6 space-y-6 m-0">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2 mb-3 text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" /> Matched Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.matchedSkills.length > 0 ? (
                    result.matchedSkills.map(skill => (
                      <Badge key={skill} variant="outline" className="px-3 py-1.5 border-emerald-200 bg-emerald-50 text-emerald-700">
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No matching skills found.</p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold flex items-center gap-2 mb-3 text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" /> Covered Responsibilities
                </h3>
                <ul className="space-y-2">
                  {result.matchedResponsibilities.length > 0 ? (
                    result.matchedResponsibilities.map((resp, i) => (
                      <li key={i} className="text-sm p-3 bg-emerald-50/50 text-emerald-900 rounded-lg border border-emerald-100 flex items-start gap-3">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-500 shrink-0" />
                        <span>{resp}</span>
                      </li>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No responsibilities matched.</p>
                  )}
                </ul>
              </div>
            </TabsContent>

            {/* TIPS TAB */}
            <TabsContent value="tips" className="p-4 md:p-6 m-0">
              <h3 className="text-lg font-bold flex items-center gap-2 mb-4 text-amber-600">
                <Lightbulb className="w-5 h-5" /> Actionable Advice
              </h3>
              <div className="space-y-4">
                <Card className="bg-amber-50/30 border-amber-100 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-amber-900">1. Integrate Exact Keywords</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-amber-800">
                    ATS systems often look for exact string matches. Make sure terms like <strong>{result.missingSkills[0] || 'specific technologies'}</strong> appear exactly as written in the job description.
                  </CardContent>
                </Card>
                <Card className="bg-blue-50/30 border-blue-100 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-blue-900">2. Quantify Your Impact</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-blue-800">
                    Where possible, add metrics to your bullet points. Instead of "Improved performance", use "Improved performance by 25% over 3 months".
                  </CardContent>
                </Card>
                <Card className="bg-purple-50/30 border-purple-100 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-purple-900">3. Use the Modify Tool</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-purple-800">
                    Head over to the <strong>Modify</strong> tab to use AI to seamlessly weave missing responsibilities into your existing experience bullets.
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* MODIFY TAB */}
            <TabsContent value="modify" className="p-4 md:p-6 m-0">
              <div className="space-y-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" /> AI Section Optimizer
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Select a section from your resume (e.g., a specific job experience) and paste it here. 
                    We'll rewrite it to naturally include missing keywords from the job description.
                  </p>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Input Area */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="sectionName">Section Title</Label>
                    <Input 
                      id="sectionName" 
                      placeholder="e.g. Senior Frontend Engineer at Acme Corp" 
                      value={sectionName}
                      onChange={(e) => setSectionName(e.target.value)}
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sectionContent">Current Content</Label>
                    <Textarea 
                      id="sectionContent" 
                      placeholder="- Led development of...\n- Reduced load times by..." 
                      className="min-h-[220px] resize-y bg-background font-mono text-sm leading-relaxed"
                      value={sectionContent}
                      onChange={(e) => setSectionContent(e.target.value)}
                    />
                  </div>
                  <Button 
                    className="w-full shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all font-semibold"
                    onClick={handleOptimize}
                    disabled={optimizeMutation.isPending || !sectionName || !sectionContent}
                  >
                    {optimizeMutation.isPending ? (
                      <span className="flex items-center gap-2">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                          <Sparkles className="w-4 h-4" />
                        </motion.div>
                        Generating...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4" /> Generate Optimized Content
                      </span>
                    )}
                  </Button>
                </div>

                {/* Output Area */}
                <div className="flex flex-col h-full space-y-4">
                  <Label>Optimized Result</Label>
                  <div className="flex-1 relative">
                    <div className={`absolute inset-0 rounded-xl border-2 transition-colors duration-300 ${optimizeMutation.data ? 'border-primary/50 bg-primary/5' : 'border-dashed border-border bg-muted/20 flex items-center justify-center'}`}>
                      {optimizeMutation.isPending ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-primary animate-pulse">
                          <Sparkles className="w-8 h-8 mb-2" />
                          <p className="font-medium">Crafting the perfect pitch...</p>
                        </div>
                      ) : optimizeMutation.data ? (
                        <div className="absolute inset-0 p-4 overflow-auto custom-scrollbar">
                          <div className="prose prose-sm max-w-none text-foreground font-mono leading-relaxed whitespace-pre-wrap">
                            {optimizeMutation.data.optimizedContent}
                          </div>
                          
                          {optimizeMutation.data.keywordsAdded && optimizeMutation.data.keywordsAdded.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-primary/20">
                              <p className="text-xs font-semibold text-primary mb-2 uppercase tracking-wider">Keywords Incorporated:</p>
                              <div className="flex flex-wrap gap-1">
                                {optimizeMutation.data.keywordsAdded.map(kw => (
                                  <Badge key={kw} variant="secondary" className="text-[10px] bg-white shadow-sm">{kw}</Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground p-6">
                          <Sparkles className="w-8 h-8 mx-auto mb-3 opacity-20" />
                          <p className="text-sm">Your optimized text will appear here.</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Action Buttons for Result */}
                  <AnimatePresence>
                    {optimizeMutation.data && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex gap-3 pt-2"
                      >
                        <Button variant="outline" className="flex-1" onClick={copyToClipboard}>
                          {copied ? <Check className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />}
                          {copied ? "Copied" : "Copy"}
                        </Button>
                        <Button className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/25" onClick={handleApply}>
                          <CheckCircle2 className="w-4 h-4 mr-2" /> Apply to Resume Text
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}
