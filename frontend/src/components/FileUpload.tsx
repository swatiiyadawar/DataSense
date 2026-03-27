import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, FileCheck, AlertCircle, Loader2, X } from 'lucide-react';
import axios from 'axios';
import type { InsightData } from '../App';
import { motion, AnimatePresence } from 'framer-motion';

interface FileUploadProps {
    onSuccess: (data: InsightData) => void;
}

export default function FileUpload({ onSuccess }: FileUploadProps) {
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [loadingText, setLoadingText] = useState("Analyzing data…");
    const [error, setError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!loading) return;
        const texts = [
            "Parsing file structure…",
            "Extracting schema and column metadata…",
            "AI is mapping relations…",
            "Generating optimized visual configurations…",
            "Finalizing your interactive dashboard…"
        ];
        let i = 0;
        setLoadingText(texts[0]);
        const interval = setInterval(() => { i = (i + 1) % texts.length; setLoadingText(texts[i]); }, 2500);
        return () => clearInterval(interval);
    }, [loading]);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation();
        setDragActive(e.type === "dragenter" || e.type === "dragover");
    };
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation(); setDragActive(false);
        if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
    };
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) handleFile(e.target.files[0]);
    };
    const handleFile = (f: File) => { setFile(f); setError(null); };
    const removeFile = () => { setFile(null); if(inputRef.current) inputRef.current.value = ""; };

    const handleUpload = async () => {
        if (!file) return;
        setLoading(true); setError(null);
        const fd = new FormData(); fd.append("file", file);
        try {
            const res = await axios.post("http://localhost:8000/api/upload", fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            onSuccess(res.data);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Upload failed.");
            setFile(null);
        } finally { setLoading(false); }
    };

    return (
        <div className="flex-1 flex items-center justify-center p-4" style={{ background: 'var(--bg-canvas)' }}>
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-2xl mx-auto flex flex-col items-center"
            >
                {/* Branding */}
                <div className="mb-12 text-center">
                    <div className="inline-flex items-center gap-3 mb-4">
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" className="transform-gpu transition-transform hover:scale-110">
                            <rect x="4" y="4" width="16" height="16" rx="4" transform="rotate(10 12 12)"
                                  fill="var(--accent)" opacity="0.8" />
                            <rect x="6" y="6" width="12" height="12" rx="3" transform="rotate(10 12 12)"
                                  fill="var(--accent)" />
                        </svg>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 32, color: 'var(--text-primary)' }}>
                            DataSense
                        </span>
                    </div>
                    <p style={{ fontSize: 16, color: 'var(--text-secondary)' }}>Your data, instantly understood.</p>
                </div>

                {/* Dropzone */}
                <div
                    className="w-full cursor-pointer transition-all duration-300 ease-in-out"
                    style={{
                        border: `2px dashed ${dragActive ? 'var(--accent)' : 'var(--border)'}`,
                        borderRadius: 20,
                        background: dragActive ? 'var(--accent-dim)' : 'var(--bg-inset)',
                    }}
                    onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag}
                    onDrop={handleDrop} onClick={() => !file && inputRef.current?.click()}
                >
                    <input ref={inputRef} type="file" className="hidden" accept=".csv,.xlsx,.xls,.json,.pdf" onChange={handleChange} disabled={!!file}/>
                    <AnimatePresence mode="wait">
                        {!file ? (
                            <motion.div
                                key="upload"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="flex flex-col items-center justify-center gap-3 p-12"
                            >
                                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)'}}>
                                    <UploadCloud size={32} style={{ color: 'var(--accent-text)' }} />
                                </div>
                                <p style={{ fontSize: 16, fontWeight: 500, color: 'var(--text-primary)', marginTop: 8 }}>
                                    Drop file here or click to browse
                                </p>
                                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                                    Supports CSV, XLSX, JSON, PDF (max 50MB)
                                </p>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="file"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="flex flex-col items-center justify-center gap-4 p-8"
                            >
                                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'var(--success-dim)', border: '1px solid var(--success)'}}>
                                    <FileCheck size={32} style={{ color: 'var(--success)' }} />
                                </div>
                                <div className="text-center">
                                    <p style={{ fontSize: 16, fontWeight: 500, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                                        {file.name}
                                    </p>
                                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                        {(file.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                </div>
                                <button 
                                    onClick={removeFile}
                                    className="flex items-center justify-center gap-1.5 text-xs transition-colors"
                                    style={{ color: 'var(--text-muted)', padding: '4px 8px', borderRadius: 6 }}
                                >
                                    <X size={12} /> Remove file
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Error */}
                <AnimatePresence>
                {error && (
                    <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-3 mt-5 px-4 py-3 rounded-xl w-full text-sm"
                        style={{ background: 'var(--danger-dim)', color: 'var(--danger)', border: '1px solid var(--danger)' }}
                    >
                        <AlertCircle size={20} /> {error}
                    </motion.div>
                )}
                </AnimatePresence>

                {/* Submit */}
                <motion.button
                    disabled={!file || loading} onClick={handleUpload}
                    className="w-full mt-5 flex items-center justify-center gap-2.5 transition-all duration-300"
                    style={{
                        background: 'var(--accent)',
                        color: 'white',
                        borderRadius: 12, padding: '14px 28px', fontSize: 16, fontWeight: 600,
                        boxShadow: '0 4px 14px 0 rgba(129, 140, 248, 0.3)',
                    }}
                    whileHover={{ scale: !file || loading ? 1 : 1.03 }}
                    whileTap={{ scale: !file || loading ? 1 : 0.98 }}
                >
                    {loading ? (
                        <><Loader2 size={20} className="animate-spin" /><span>{loadingText}</span></>
                    ) : (
                        'Generate Dashboard'
                    )}
                </motion.button>
            </motion.div>
        </div>
    );
}
