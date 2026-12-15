import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Github, Linkedin, Mail, ExternalLink, FileText, Trophy, MapPin, Award, Fingerprint } from "lucide-react";
import { profileData, experience, projects, education, academicResearches, certifications, awards, githubSignal } from "@/data/profile";

const AcademicPortfolio = () => {
    const TABS = ["about", "research", "projects", "achievements"] as const;
    type Tab = (typeof TABS)[number];
    const [activeTab, setActiveTab] = useState<Tab>("about");
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        setIsLoaded(true);
        window.scrollTo(0, 0);
    }, []);

    if (!isLoaded) return <div className="min-h-screen bg-white"></div>;

    return (
        <div className="min-h-screen bg-[#f8fafc] w-full text-slate-800 font-sans selection:bg-blue-200 selection:text-blue-900 overflow-x-hidden relative">
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#e7edf3_1px,transparent_1px),linear-gradient(to_bottom,#e7edf3_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_0%,#000_10%,transparent_100%)] opacity-60"></div>
            </div>

            <div className="relative z-10 flex flex-col min-h-screen">
                {/* Header / Navigation */}
                <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200/60 shadow-sm transition-all duration-300">
                    <div className="container mx-auto px-4 md:px-8 py-3">
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-50 rounded-xl border border-blue-100/50 shadow-sm">
                                    <GraduationCap className="text-blue-600" size={24} />
                                </div>
                                <div>
                                    <h1 className="text-xl font-serif font-bold text-slate-900 tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
                                        {profileData.name}
                                    </h1>
                                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mt-1">
                                        Academic Portfolio
                                    </p>
                                </div>
                            </div>

                            <nav className="flex flex-wrap justify-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/50 backdrop-blur-md shadow-inner">
                                {TABS.map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 capitalize ${activeTab === tab 
                                            ? "bg-white text-blue-700 shadow-sm scale-100" 
                                            : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 scale-95"
                                        }`}
                                    >
                                        {tab === "about" ? "Profile" : tab === "achievements" ? "Credentials" : tab}
                                    </button>
                                ))}
                            </nav>

                            <Link to="/portfolio" className="group flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest bg-slate-50 hover:bg-blue-50 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-blue-200">
                                Switch Mode
                            </Link>
                        </div>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="container mx-auto px-4 md:px-8 py-12 max-w-5xl flex-grow">

                    {/* Profile Tab */}
                    {activeTab === "about" && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <div className="md:col-span-1 space-y-6">
                                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200/60 text-center flex flex-col items-center">
                                    <div className="w-48 h-48 mb-6 rounded-full overflow-hidden border-4 border-slate-50 shadow-md">
                                        <img src={profileData.avatar} alt={`${profileData.name} profile photo`} width={96} height={96} className="w-full h-full object-cover" />
                                    </div>
                                    <h2 className="text-2xl font-serif font-bold text-slate-900 mb-1">{profileData.name}</h2>
                                    <p className="text-blue-600 font-semibold mb-6 uppercase tracking-wider text-[10px]">{profileData.title}</p>
                                    
                                    <div className="flex justify-center gap-3 mb-8">
                                        {profileData.socials.slice(0, 4).map((social, idx) => (
                                            <a key={idx} href={social.url} target="_blank" title={social.platform} className="p-2.5 bg-slate-50 rounded-xl text-slate-500 border border-slate-200/50 hover:bg-blue-600 hover:text-white transition-all">
                                                {social.platform === "GitHub" && <Github size={18} />}
                                                {social.platform === "LinkedIn" && <Linkedin size={18} />}
                                                {social.platform === "Google Scholar" && <GraduationCap size={18} />}
                                                {social.platform === "ORCID" && <Fingerprint size={18} />}
                                                {["GitHub", "LinkedIn", "Google Scholar", "ORCID"].indexOf(social.platform) === -1 && <ExternalLink size={18} />}
                                            </a>
                                        ))}
                                    </div>

                                    <div className="w-full text-sm text-slate-600 space-y-3 text-left border-t border-slate-100 pt-6">
                                        <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl">
                                            <MapPin size={16} className="text-blue-500" />
                                            <span className="font-medium text-xs">{profileData.location}</span>
                                        </div>
                                        <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl">
                                            <GraduationCap size={16} className="text-blue-500" />
                                            <span className="font-medium text-xs truncate">{education.degree}</span>
                                        </div>
                                        <a href={`mailto:${profileData.email}`} className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl hover:bg-blue-50 transition-colors">
                                            <Mail size={16} className="text-blue-500" />
                                            <span className="font-medium text-xs truncate">{profileData.email}</span>
                                        </a>
                                        <a href="https://cal.com/zierax" target="_blank" className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl hover:bg-blue-50 transition-colors">
                                            <ExternalLink size={16} className="text-blue-500" />
                                            <span className="font-medium text-xs">Schedule a call · cal.com/zierax</span>
                                        </a>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/60">
                                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">GitHub evidence · {githubSignal.refreshed}</p>
                                    <div className="grid grid-cols-2 gap-3">
                                        {[
                                            ["Public repos", githubSignal.publicRepos + githubSignal.division36PublicRepos],
                                            ["Owned stars", githubSignal.combinedOwnedRepoStars],
                                            ["Followers", githubSignal.followers],
                                            ["Starred tab", githubSignal.profileStarredCount ?? "n/a"],
                                        ].map(([label, value]) => (
                                            <div key={label} className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
                                                <p className="text-xl font-bold text-slate-900">{value}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{label}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="md:col-span-2 space-y-8">
                                <section className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-slate-200/60">
                                    <h2 className="text-2xl font-serif font-bold text-slate-900 mb-6">Scholarly Biography</h2>
                                    <p className="text-slate-700 leading-relaxed mb-6 font-medium">{profileData.bio}</p>
                                    <div className="p-4 bg-blue-50 rounded-2xl border-l-4 border-blue-500 italic text-slate-600 text-sm">
                                        Mission-Critical Systems Safety, Security and Sustainability Engineer (MCS-SSS) and Founder of Division-36. Independent XAI researcher working on deterministic logic and the Truthimatics framework.
                                    </div>
                                </section>

                                <section className="space-y-6">
                                    <h3 className="text-xl font-serif font-bold text-slate-800 border-b pb-2">Academic Journey</h3>
                                    <div className="space-y-6">
                                        {experience.map((exp, idx) => (
                                            <div key={idx} className="relative pl-6 border-l border-slate-200">
                                                <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-blue-500"></div>
                                                <h4 className="font-bold text-slate-900">{exp.title}</h4>
                                                <p className="text-blue-600 text-xs font-bold mb-2">{exp.company} | {exp.period}</p>
                                                <p className="text-slate-600 text-sm mb-3">{exp.description}</p>
                                                <ul className="space-y-1">
                                                    {exp.achievements.slice(0, 3).map((ach, i) => (
                                                        <li key={i} className="text-xs text-slate-500 flex items-start gap-2">
                                                            <span className="text-blue-400 mt-1">●</span> {ach}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </div>
                        </div>
                    )}

                    {/* Research Tab */}
                    {activeTab === "research" && (() => {
                        // Group by what the status actually means. A flat list
                        // gives a withdrawn paper the same weight as an
                        // accepted one, which is the opposite of evidence-first.
                        const groups = [
                            { key: "published", label: "Published", hint: "in a venue's proceedings",
                              match: (s: string) => /published/i.test(s) },
                            { key: "accepted", label: "Accepted", hint: "a venue accepted the work",
                              match: (s: string) => s === "Accepted" },
                            { key: "withdrawn", label: "Accepted, then withdrawn or redirected", hint: "not in proceedings",
                              match: (s: string) => /withdrawn/i.test(s) },
                            { key: "draft", label: "Draft · venue to be announced", hint: "no current venue",
                              match: (s: string) => /draft/i.test(s) },
                            { key: "review", label: "Under review", hint: "submitted, no decision",
                              match: (s: string) => /under review/i.test(s) },
                            { key: "independent", label: "Independent research, preprints and theory", hint: "self-published record",
                              match: () => true },
                        ];
                        const statusOf = (p: typeof academicResearches[number]) => p.status ?? p.date;
                        const assigned = groups.map((g) => ({
                            ...g,
                            papers: academicResearches.filter((paper) => {
                                const s = statusOf(paper);
                                for (const other of groups) {
                                    if (other.match(s)) return other.key === g.key;
                                }
                                return false;
                            }),
                        }));
                        const dois = academicResearches.filter((p) => p.doiLink).length;
                        const accepted = assigned.find((g) => g.key === "accepted").papers.length + assigned.find((g) => g.key === "published").papers.length;
                        return (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-10">
                            <div className="text-center">
                                <h2 className="text-3xl font-serif font-bold text-slate-900">Research Record</h2>
                                <p className="mt-3 text-sm text-slate-500">
                                    Statuses are stated exactly. "Accepted" is never used as a synonym for published.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                                {[
                                    ["Records", academicResearches.length],
                                    ["Accepted / published", accepted],
                                    ["Versioned DOIs", dois],
                                    ["Under review", assigned.find((g) => g.key === "review").papers.length],
                                ].map(([label, value]) => (
                                    <div key={label as string} className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
                                        <p className="text-3xl font-black text-slate-900">{value as number}</p>
                                        <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">{label as string}</p>
                                    </div>
                                ))}
                            </div>

                            {assigned.filter((g) => g.papers.length > 0).map((group) => (
                                <section key={group.key}>
                                    <div className="mb-4 flex flex-wrap items-baseline gap-3 border-b border-slate-200 pb-2">
                                        <h3 className="font-serif text-xl font-bold text-slate-900">{group.label}</h3>
                                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">{group.papers.length}</span>
                                        <span className="text-[11px] text-slate-400">{group.hint}</span>
                                    </div>
                                    <div className="grid gap-4">
                                        {group.papers.map((paper) => (
                                            <article key={paper.title} className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-sm">
                                                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                                                    <h4 className="font-serif text-lg font-bold leading-tight text-slate-900">{paper.title}</h4>
                                                    <span className="shrink-0 self-start rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-600">
                                                        {statusOf(paper)}
                                                    </span>
                                                </div>
                                                {paper.journalOrConference && (
                                                    <p className="mt-2 text-xs font-bold text-blue-700">{paper.journalOrConference}</p>
                                                )}
                                                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">{paper.description}</p>
                                                {paper.impact && (
                                                    <p className="mt-2 text-[11px] uppercase tracking-wide text-slate-400">Impact: {paper.impact}</p>
                                                )}
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    {paper.doiLink && (
                                                        <a href={paper.doiLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white">
                                                            DOI / record <ExternalLink size={11} />
                                                        </a>
                                                    )}
                                                    {paper.pdfLink && (
                                                        <a href={paper.pdfLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700">
                                                            PDF <FileText size={11} />
                                                        </a>
                                                    )}
                                                    {paper.link && !paper.doiLink && (
                                                        <a href={paper.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700">
                                                            Source <ExternalLink size={11} />
                                                        </a>
                                                    )}
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>
                        );
                    })()}

                    {/* Projects Tab */}
                    {activeTab === "projects" && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-8">
                            <h2 className="text-3xl font-serif font-bold text-slate-900 text-center mb-12">System Implementations</h2>
                            <div className="grid md:grid-cols-2 gap-6">
                                {projects.map((project, idx) => (
                                    <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-200 flex flex-col">
                                        <h3 className="text-xl font-bold font-serif text-slate-900 mb-2">{project.title}</h3>
                                        <p className="text-slate-600 text-sm mb-4 flex-grow">{project.description}</p>
                                        <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-50">
                                            {project.tags.slice(0, 3).map((tag, i) => (
                                                <span key={i} className="text-[10px] uppercase font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Achievements Tab */}
                    {activeTab === "achievements" && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 grid md:grid-cols-2 gap-8">
                            <section className="bg-white p-8 rounded-3xl border border-slate-200">
                                <h3 className="text-xl font-serif font-bold text-slate-900 mb-6 flex items-center gap-2">
                                    <Award size={20} className="text-blue-500" /> Certifications
                                </h3>
                                <div className="space-y-4">
                                    {certifications.map((cert, idx) => (
                                        <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                            <p className="font-bold text-slate-800 text-sm">{cert.name}</p>
                                            <p className="text-xs text-slate-500">{cert.issuer} • {cert.date}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                            <section className="bg-white p-8 rounded-3xl border border-slate-200">
                                <h3 className="text-xl font-serif font-bold text-slate-900 mb-6 flex items-center gap-2">
                                    <Trophy size={20} className="text-amber-500" /> Honors
                                </h3>
                                <div className="space-y-4">
                                    {awards.map((award, idx) => (
                                        <div key={idx} className="p-4 bg-amber-50/30 rounded-2xl border border-amber-100/50">
                                            <p className="font-bold text-slate-800 text-sm">{award.title}</p>
                                            <p className="text-[11px] text-slate-500">{award.description || award.issuer}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    )}

                </main>

                <footer className="bg-white border-t border-slate-200 py-8 text-center mt-20">
                    <div className="container mx-auto px-4">
                        <p className="font-serif font-bold text-slate-900">{profileData.name} | Curriculum Vitae</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">{new Date().getFullYear()} — Research Intelligence Portfolio</p>
                        <p className="text-[10px] text-slate-400 mt-3">
                            One session record per visit · <Link to="/privacy" className="underline hover:text-blue-600">Privacy & disclaimers</Link>
                        </p>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default AcademicPortfolio;
