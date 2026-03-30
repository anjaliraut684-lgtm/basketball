/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Loader2, Sparkles, Download, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_PROMPT = "A professional composite leather basketball, macro view. The surface is covered in thousands of tiny, distinct orange pebbles that glint under stadium lights. Deep, recessed black rubber channels divide the sections. Small beads of moisture and a fine layer of dust are trapped between the pebbles. Soft rim lighting emphasizes the perfect spherical curve against a dark, out-of-focus hardwood court background.";

export default function App() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateImage = async () => {
    setLoading(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      });

      let foundImageUrl = null;
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            foundImageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (foundImageUrl) {
        setImageUrl(foundImageUrl);
      } else {
        throw new Error("No image was generated in the response.");
      }
    } catch (err) {
      console.error("Generation error:", err);
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = 'basketball-macro.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-orange-500/30">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
      </div>

      <main className="relative z-10 max-w-4xl mx-auto px-6 py-12 md:py-20">
        <header className="mb-12 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-mono uppercase tracking-widest mb-4"
          >
            <Circle size={14} className="fill-orange-500/20" />
            <span>Pro Visualizer</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent"
          >
            Anatomy of the Ball
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed"
          >
            Explore the technical precision of a professional basketball through high-fidelity AI generation. 
            Focusing on pebbles, channels, and material composition.
          </motion.p>
        </header>

        <section className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm shadow-2xl"
          >
            <div className="flex flex-col gap-4">
              <label className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Generation Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-black/40 border border-zinc-800 rounded-xl p-4 text-zinc-300 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all resize-none min-h-[120px] leading-relaxed"
                placeholder="Enter your detailed prompt..."
              />
              
              <button
                onClick={generateImage}
                disabled={loading}
                className="w-full group relative overflow-hidden bg-orange-600 hover:bg-orange-500 disabled:bg-zinc-800 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-900/20"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Crafting Details...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
                    <span>Generate Macro View</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center"
              >
                {error}
              </motion.div>
            )}

            {imageUrl ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="relative group rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl aspect-square md:aspect-video flex items-center justify-center">
                  <img
                    src={imageUrl}
                    alt="Generated Basketball"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={downloadImage}
                      className="bg-white text-black px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform"
                    >
                      <Download size={18} />
                      Download High-Res
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: "Texture", value: "Pebbled Surface" },
                    { label: "Lighting", value: "Stadium Rim Light" },
                    { label: "Material", value: "Composite Leather" }
                  ].map((item, i) => (
                    <div key={i} className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                      <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1">{item.label}</div>
                      <div className="text-sm font-medium text-zinc-300">{item.value}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="aspect-square md:aspect-video rounded-2xl border border-zinc-800 border-dashed flex flex-col items-center justify-center gap-4 bg-zinc-900/20"
              >
                <div className="relative">
                  <Circle className="text-orange-500/20 animate-bounce fill-orange-500/10" size={64} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="text-orange-500 animate-spin" size={32} />
                  </div>
                </div>
                <div className="text-zinc-500 font-mono text-xs uppercase tracking-[0.2em]">Processing Macro Details</div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="aspect-square md:aspect-video rounded-2xl border border-zinc-800 border-dashed flex flex-col items-center justify-center gap-4 bg-zinc-900/10"
              >
                <Circle className="text-zinc-800" size={48} />
                <p className="text-zinc-600 text-sm">Ready to visualize the ultimate detail</p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <footer className="mt-20 pt-8 border-t border-zinc-900 text-center">
          <p className="text-zinc-600 text-xs font-mono uppercase tracking-widest">
            Powered by Gemini 2.5 Flash Image
          </p>
        </footer>
      </main>
    </div>
  );
}
