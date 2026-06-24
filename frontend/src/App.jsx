import React, { useState, useRef, useEffect } from 'react';
import { 
  FileText, 
  UploadCloud, 
  Mail, 
  Phone, 
  Github, 
  Linkedin, 
  Globe, 
  Briefcase, 
  GraduationCap, 
  Cpu, 
  FolderGit2, 
  Code, 
  RefreshCw, 
  AlertTriangle,
  Download
} from 'lucide-react';

function App() {
  const [file, setFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [rawText, setRawText] = useState('');
  const [error, setError] = useState(null);
  
  // Dashboard state
  const [activeTab, setActiveTab] = useState('experience');
  const [strengthScore, setStrengthScore] = useState(0);

  const fileInputRef = useRef(null);

  // Calculate Resume Strength Score
  useEffect(() => {
    if (!parsedData) return;
    
    let score = 0;
    const data = parsedData;
    
    if (data.name) score += 15;
    if (data.email) score += 10;
    if (data.phone) score += 10;
    if (data.summary) score += 15;
    
    // Skills (cap at 20 pts: 4 pts per skill, up to 5)
    if (data.skills && data.skills.length) {
      score += Math.min(20, data.skills.length * 4);
    }
    
    // Experience (cap at 15 pts: 7.5 pts per item, up to 2)
    if (data.experience && data.experience.length) {
      score += Math.min(15, data.experience.length * 7.5);
    }
    
    // Education (cap at 15 pts: 7.5 pts per item, up to 2)
    if (data.education && data.education.length) {
      score += Math.min(15, data.education.length * 7.5);
    }
    
    // Projects (cap at 10 pts: 5 pts per item, up to 2)
    if (data.projects && data.projects.length) {
      score += Math.min(10, data.projects.length * 5);
    }
    
    setStrengthScore(Math.round(score));
  }, [parsedData]);

  // Set default tab when parsedData changes
  useEffect(() => {
    if (parsedData) {
      if (parsedData.experience && parsedData.experience.length > 0) {
        setActiveTab('experience');
      } else if (parsedData.education && parsedData.education.length > 0) {
        setActiveTab('education');
      } else if (parsedData.skills && parsedData.skills.length > 0) {
        setActiveTab('skills');
      } else {
        setActiveTab('json');
      }
    }
  }, [parsedData]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      const selectedFile = droppedFiles[0];
      if (selectedFile.type === 'application/pdf') {
        uploadFile(selectedFile);
      } else {
        setError('Only PDF resumes are supported.');
      }
    }
  };

  const handleFileChange = (e) => {
    const selectedFiles = e.target.files;
    if (selectedFiles.length > 0) {
      const selectedFile = selectedFiles[0];
      if (selectedFile.type === 'application/pdf') {
        uploadFile(selectedFile);
      } else {
        setError('Only PDF resumes are supported.');
      }
    }
  };

  const handleZoneClick = () => {
    fileInputRef.current.click();
  };

  const uploadFile = async (selectedFile) => {
    setFile(selectedFile);
    setLoading(true);
    setError(null);
    setParsedData(null);
    setRawText('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
      const response = await fetch(`${apiUrl}/api/parse`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({}));
        throw new Error(errorJson.error || 'Server error while parsing the resume.');
      }

      const result = await response.json();
      if (result.success) {
        setParsedData(result.data);
        setRawText(result.rawText);
      } else {
        throw new Error(result.error || 'Failed to extract data.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Connection to the backend failed. Make sure the Node.js server is running.');
    } finally {
      setLoading(false);
    }
  };

  const triggerReset = () => {
    setFile(null);
    setParsedData(null);
    setRawText('');
    setError(null);
  };

  const downloadJson = () => {
    if (!parsedData) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(parsedData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${(parsedData.name || 'resume_parsed').replace(/\s+/g, '_')}_data.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Circular progress calculations
  const strokeRadius = 40;
  const strokeCircumference = 2 * Math.PI * strokeRadius;
  const strokeDashoffset = strokeCircumference - (strengthScore / 100) * strokeCircumference;

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-8 min-h-screen flex flex-col gap-8">
      {/* HEADER SECTION */}
      <header className="flex justify-between items-center flex-wrap gap-6 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-500 to-pink-500 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white">
            <FileText size={24} />
          </div>
          <div className="logo-text">
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">ResumeForge</h1>
            <p className="text-sm text-slate-400 font-secondary">Heuristic-Based PDF Resume Parser</p>
          </div>
        </div>
      </header>

      {/* ERROR MESSAGE BAR */}
      {error && (
        <div className="glass-card p-4 border-l-4 border-red-500 flex items-center gap-3 rounded-xl">
          <AlertTriangle className="text-red-500" />
          <div>
            <h4 className="text-red-500 font-semibold">Error Encountered</h4>
            <p className="text-slate-400 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* MAIN LAYOUT */}
      <main className="flex-1 flex flex-col justify-center">
        {!file && !loading && (
          <div 
            className={`flex flex-col items-center justify-center p-16 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 text-center gap-6 group ${
              isDragOver 
                ? 'border-indigo-500 bg-indigo-500/5 scale-[1.01]' 
                : 'border-indigo-500/30 bg-slate-900/30 hover:border-indigo-500/60'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleZoneClick}
          >
            <input 
              type="file" 
              accept=".pdf"
              ref={fileInputRef} 
              className="hidden"
              onChange={handleFileChange} 
            />

            <div className="w-20 h-20 rounded-full bg-indigo-500/5 border border-indigo-500/15 flex items-center justify-center text-indigo-500 transition-all duration-300 group-hover:bg-indigo-500 group-hover:text-white group-hover:scale-110 group-hover:rotate-6 group-hover:shadow-lg group-hover:shadow-indigo-500/40 pulse-glow-anim">
              <UploadCloud size={40} />
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-bold">Upload your Resume PDF</h2>
              <p className="text-slate-400 text-base">
                Drag and drop your PDF file here, or click to browse files
              </p>
            </div>

            <div className="flex gap-6 text-xs text-slate-500 bg-white/[0.01] px-6 py-3 rounded-full border border-white/5">
              <span>Supported: PDF</span>
              <span>•</span>
              <span>Max size: 10MB</span>
            </div>
          </div>
        )}

        {/* LOADING STATE */}
        {loading && (
          <div className="glass-card flex flex-col items-center justify-center gap-6 p-16 rounded-2xl">
            <div className="w-12 h-12 border-4 border-indigo-600/10 border-t-indigo-500 rounded-full spinner"></div>
            <div className="text-center flex flex-col gap-1">
              <h3 className="text-lg font-semibold">Analyzing Document...</h3>
              <p className="text-slate-400 text-sm">
                Running structural parsing heuristic algorithms...
              </p>
            </div>
          </div>
        )}

        {/* DASHBOARD RESULT PRESENTATION */}
        {parsedData && !loading && (
          <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-8 items-start">
            {/* SIDEBAR PANEL */}
            <div className="glass-card hover:glass-card-hover p-8 flex flex-col gap-6 lg:sticky lg:top-8 rounded-2xl">
              <div className="flex flex-col items-center text-center gap-3 border-b border-white/5 pb-6">
                <div className="w-18 h-18 rounded-full bg-gradient-to-br from-indigo-500 to-teal-500 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-indigo-500/20">
                  {(parsedData.name || 'U').charAt(0).toUpperCase()}
                </div>
                <h3 className="text-xl font-bold text-slate-100">{parsedData.name || 'Unnamed Candidate'}</h3>
                {parsedData.summary && (
                  <p className="text-[0.9rem] text-slate-400 leading-relaxed font-secondary">{parsedData.summary}</p>
                )}
              </div>

              {/* Strength Score Meter */}
              <div className="flex flex-col items-center gap-3 bg-white/[0.015] border border-white/5 rounded-xl p-5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resume Quality Score</h4>
                <div className="relative w-[100px] h-[100px] circular-progress">
                  <svg className="w-[100px] h-[100px]">
                    <defs>
                      <linearGradient id="gradient-accent" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--color-primary)" />
                        <stop offset="100%" stopColor="var(--color-accent)" />
                      </linearGradient>
                    </defs>
                    <circle className="stroke-white/5" cx="50" cy="50" r={strokeRadius} />
                    <circle 
                      className="fg-circle" 
                      cx="50" 
                      cy="50" 
                      r={strokeRadius} 
                      strokeDasharray={strokeCircumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl font-bold text-slate-100">{strengthScore}%</span>
                </div>
                <p className="text-[0.7rem] text-slate-500 text-center leading-normal">
                  Based on structure, skills density, education depth, and contact completeness
                </p>
              </div>

              {/* Contact Details List */}
              <div className="flex flex-col gap-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Contact & Networks</h4>
                
                {parsedData.email && (
                  <a href={`mailto:${parsedData.email}`} className="flex items-center gap-3 font-secondary text-[0.9rem] text-slate-400 hover:text-indigo-400 transition-colors duration-300">
                    <Mail size={16} className="text-indigo-400" />
                    <span className="truncate">{parsedData.email}</span>
                  </a>
                )}
                
                {parsedData.phone && (
                  <div className="flex items-center gap-3 font-secondary text-[0.9rem] text-slate-400">
                    <Phone size={16} className="text-indigo-400" />
                    <span>{parsedData.phone}</span>
                  </div>
                )}
                
                {parsedData.links?.linkedin && (
                  <a href={parsedData.links.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 font-secondary text-[0.9rem] text-slate-400 hover:text-indigo-400 transition-colors duration-300">
                    <Linkedin size={16} className="text-indigo-400" />
                    <span>LinkedIn Profile</span>
                  </a>
                )}
                
                {parsedData.links?.github && (
                  <a href={parsedData.links.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 font-secondary text-[0.9rem] text-slate-400 hover:text-indigo-400 transition-colors duration-300">
                    <Github size={16} className="text-indigo-400" />
                    <span>GitHub Profile</span>
                  </a>
                )}
                
                {parsedData.links?.portfolio && (
                  <a href={parsedData.links.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 font-secondary text-[0.9rem] text-slate-400 hover:text-indigo-400 transition-colors duration-300">
                    <Globe size={16} className="text-indigo-400" />
                    <span>Portfolio / Website</span>
                  </a>
                )}

                {(!parsedData.email && !parsedData.phone && !parsedData.links?.linkedin && !parsedData.links?.github && !parsedData.links?.portfolio) && (
                  <p className="italic text-slate-500 text-sm">No contact details detected.</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2.5 mt-4 pt-6 border-t border-white/5">
                <button 
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold text-[0.95rem] rounded-xl cursor-pointer transition-all duration-300 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5" 
                  onClick={downloadJson}
                >
                  <Download size={16} />
                  Export JSON
                </button>
                <button 
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold text-[0.95rem] rounded-xl cursor-pointer transition-all duration-300 bg-white/5 border border-white/5 hover:border-white/15 hover:bg-white/10 text-white" 
                  onClick={triggerReset}
                >
                  <RefreshCw size={16} />
                  Parse New PDF
                </button>
              </div>
            </div>

            {/* CONTENT VIEWER PANEL */}
            <div className="flex flex-col gap-6">
              {/* Tab Selector */}
              <nav className="flex gap-1.5 bg-white/[0.02] border border-white/5 p-1 rounded-xl overflow-x-auto">
                <button 
                  className={`flex-1 text-slate-400 font-semibold text-[0.95rem] px-5 py-3 rounded-lg cursor-pointer transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap hover:text-slate-100 ${
                    activeTab === 'experience' 
                      ? 'text-white bg-indigo-600 shadow-md shadow-indigo-600/30' 
                      : 'hover:bg-white/[0.02]'
                  }`}
                  onClick={() => setActiveTab('experience')}
                >
                  <Briefcase size={16} />
                  Experience
                </button>
                <button 
                  className={`flex-1 text-slate-400 font-semibold text-[0.95rem] px-5 py-3 rounded-lg cursor-pointer transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap hover:text-slate-100 ${
                    activeTab === 'education' 
                      ? 'text-white bg-indigo-600 shadow-md shadow-indigo-600/30' 
                      : 'hover:bg-white/[0.02]'
                  }`}
                  onClick={() => setActiveTab('education')}
                >
                  <GraduationCap size={16} />
                  Education
                </button>
                <button 
                  className={`flex-1 text-slate-400 font-semibold text-[0.95rem] px-5 py-3 rounded-lg cursor-pointer transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap hover:text-slate-100 ${
                    activeTab === 'skills' 
                      ? 'text-white bg-indigo-600 shadow-md shadow-indigo-600/30' 
                      : 'hover:bg-white/[0.02]'
                  }`}
                  onClick={() => setActiveTab('skills')}
                >
                  <Cpu size={16} />
                  Skills
                </button>
                <button 
                  className={`flex-1 text-slate-400 font-semibold text-[0.95rem] px-5 py-3 rounded-lg cursor-pointer transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap hover:text-slate-100 ${
                    activeTab === 'projects' 
                      ? 'text-white bg-indigo-600 shadow-md shadow-indigo-600/30' 
                      : 'hover:bg-white/[0.02]'
                  }`}
                  onClick={() => setActiveTab('projects')}
                >
                  <FolderGit2 size={16} />
                  Projects
                </button>
                <button 
                  className={`flex-1 text-slate-400 font-semibold text-[0.95rem] px-5 py-3 rounded-lg cursor-pointer transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap hover:text-slate-100 ${
                    activeTab === 'json' 
                      ? 'text-white bg-indigo-600 shadow-md shadow-indigo-600/30' 
                      : 'hover:bg-white/[0.02]'
                  }`}
                  onClick={() => setActiveTab('json')}
                >
                  <Code size={16} />
                  Parsed JSON
                </button>
              </nav>

              {/* Tab Content Display */}
              <div className="glass-card hover:glass-card-hover p-8 min-h-[400px] rounded-2xl">
                {activeTab === 'experience' && (
                  <div>
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-l-4 border-indigo-500 pl-3">Work Experience</h3>
                    {parsedData.experience && parsedData.experience.length > 0 ? (
                      <div className="flex flex-col gap-6 relative border-l-2 border-white/5 pl-6 ml-2">
                        {parsedData.experience.map((exp, index) => (
                          <div key={index} className="relative flex flex-col gap-2">
                            <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-indigo-500 border-2 border-slate-950 shadow-md shadow-indigo-500"></div>
                            <div className="flex justify-between items-start flex-wrap gap-2">
                              <div>
                                <h4 className="text-lg font-semibold text-slate-100">{exp.role || 'Role / Position'}</h4>
                                <div className="text-[0.95rem] font-medium text-teal-400">{exp.company || 'Company Name'}</div>
                              </div>
                              {exp.duration && (
                                <span className="text-xs text-slate-400 bg-white/[0.03] px-2.5 py-1 border border-white/5 rounded-md">{exp.duration}</span>
                              )}
                            </div>
                            {exp.description && (
                              <p className="text-[0.9rem] text-slate-400 leading-relaxed whitespace-pre-line font-secondary">{exp.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-4 p-16 text-slate-400">
                        <Briefcase size={40} className="text-slate-500" />
                        <p>No work history parsed from this document.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'education' && (
                  <div>
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-l-4 border-indigo-500 pl-3">Education History</h3>
                    {parsedData.education && parsedData.education.length > 0 ? (
                      <div className="flex flex-col gap-6 relative border-l-2 border-white/5 pl-6 ml-2">
                        {parsedData.education.map((edu, index) => (
                          <div key={index} className="relative flex flex-col gap-2">
                            <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-indigo-500 border-2 border-slate-950 shadow-md shadow-indigo-500"></div>
                            <div className="flex justify-between items-start flex-wrap gap-2">
                              <div>
                                <h4 className="text-lg font-semibold text-slate-100">{edu.degree || 'Degree / Course'}</h4>
                                <div className="text-[0.95rem] font-medium text-teal-400">{edu.institution || 'University or School'}</div>
                              </div>
                              {edu.duration && (
                                <span className="text-xs text-slate-400 bg-white/[0.03] px-2.5 py-1 border border-white/5 rounded-md">{edu.duration}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-4 p-16 text-slate-400">
                        <GraduationCap size={40} className="text-slate-500" />
                        <p>No academic credentials parsed from this document.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'skills' && (
                  <div>
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-l-4 border-indigo-500 pl-3">Professional Skills</h3>
                    {parsedData.skills && parsedData.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-3">
                        {parsedData.skills.map((skill, index) => (
                          <span key={index} className="bg-indigo-500/5 border border-indigo-500/15 hover:border-transparent hover:bg-indigo-600 text-indigo-300 hover:text-white px-4 py-2 rounded-full text-[0.9rem] font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/20 cursor-default">
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-4 p-16 text-slate-400">
                        <Cpu size={40} className="text-slate-500" />
                        <p>No key skills detected in the document.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'projects' && (
                  <div>
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-l-4 border-indigo-500 pl-3">Key Projects</h3>
                    {parsedData.projects && parsedData.projects.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {parsedData.projects.map((proj, index) => (
                          <div key={index} className="p-6 bg-white/[0.015] border border-white/5 rounded-xl flex flex-col gap-4 transition-all duration-300 hover:border-teal-500/30 hover:shadow-lg hover:shadow-teal-500/5 hover:-translate-y-0.5">
                            <h4 className="text-lg font-semibold text-slate-100">{proj.title || 'Untitled Project'}</h4>
                            {proj.description && (
                              <p className="text-[0.875rem] text-slate-400 leading-relaxed font-secondary">{proj.description}</p>
                            )}
                            {proj.technologies && proj.technologies.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-auto">
                                {proj.technologies.map((tech, techIdx) => (
                                  <span key={techIdx} className="text-xs bg-teal-500/8 border border-teal-500/15 text-teal-400 px-2 py-1 rounded-md">
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-4 p-16 text-slate-400">
                        <FolderGit2 size={40} className="text-slate-500" />
                        <p>No explicit projects section parsed from the document.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'json' && (
                  <div>
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-l-4 border-indigo-500 pl-3">Extracted JSON Payload</h3>
                    <pre className="bg-black/45 border border-white/5 p-5 rounded-xl overflow-x-auto font-mono text-xs leading-relaxed text-sky-400 max-h-[500px]">
                      <code>{JSON.stringify(parsedData, null, 2)}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
