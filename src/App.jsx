import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import {
  OrbitControls,
  Float,
  MeshDistortMaterial,
  Environment,
} from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import { TextureLoader } from "three";
import { FiMail, FiLinkedin, FiGithub, FiExternalLink } from "react-icons/fi";




console.log("APP VERSION: MODAL+PROGRESS+SKILLS+EXPERIENCE+EDUCATION+CERTIFICATIONS");

// ===== 3D: Default Orb (fallback) =====
function Orb() {
  return (
    <Float speed={1.4} rotationIntensity={1.1} floatIntensity={1.6}>
      <mesh scale={2.6}>
        <icosahedronGeometry args={[1, 32]} />
        <MeshDistortMaterial
          color="#22d3ee"
          distort={0.45}
          speed={2}
          roughness={0.25}
          metalness={0.75}
        />
      </mesh>
    </Float>
  );
}

// ===== 3D: Foto kamu sebagai kartu (FIXED, pasti muncul) =====
function ProfileCard3D({ imgUrl = "/profile.jpg" }) {
  const tex = useLoader(TextureLoader, imgUrl);
  const meshRef = useRef();
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      // range -0.5..0.5
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      target.current.x = nx;
      target.current.y = ny;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame(() => {
    if (!meshRef.current) return;
    // smoothing biar modern
    meshRef.current.rotation.y += (target.current.x * 0.6 - meshRef.current.rotation.y) * 0.05;
    meshRef.current.rotation.x += (-target.current.y * 0.5 - meshRef.current.rotation.x) * 0.05;
  });

  return (
    <Float speed={1.0} rotationIntensity={0.25} floatIntensity={0.55}>
      <group>
        {/* glow belakang */}
        <mesh position={[0, 0, -0.08]} scale={[3.25, 4.1, 0.02]}>
          <planeGeometry />
          <meshStandardMaterial color="#22d3ee" transparent opacity={0.18} />
        </mesh>

        {/* kartu foto */}
        <mesh ref={meshRef} scale={[3.0, 3.8, 0.08]}>
          <planeGeometry />
          <meshStandardMaterial
            map={tex}
            roughness={0.25}
            metalness={0.12}
          />
        </mesh>

        {/* border kaca */}
        <mesh position={[0, 0, 0.01]} scale={[3.05, 3.85, 0.02]}>
          <planeGeometry />
          <meshStandardMaterial color="white" transparent opacity={0.06} />
        </mesh>
      </group>
    </Float>
  );
}

function Pill({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/80">
      {children}
    </span>
  );
}

function useActiveSection(sectionIds = []) {
  const [active, setActive] = useState(sectionIds[0] || "home");

  useEffect(() => {
    const els = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0];

        if (visible?.target?.id) setActive(visible.target.id);
      },
      { root: null, threshold: [0.2, 0.35, 0.5, 0.65], rootMargin: "-10% 0px -60% 0px" }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sectionIds]);

  return active;
}

function useScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop;
      const height = doc.scrollHeight - doc.clientHeight;
      const prog = height > 0 ? scrollTop / height : 0;
      setP(prog);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return p;
}

function ProjectCard({ project, onOpen }) {
  return (
    <motion.button
      type="button"
      onClick={() => onOpen(project)}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.45 }}
      whileHover={{ y: -4 }}
      className="group relative w-full text-left rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/30 hover:bg-white/10 transition"
    >
      <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition">
        <div className="absolute -inset-16 rounded-full bg-cyan-500/10 blur-2xl" />
      </div>

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold">{project.title}</h3>
          <span className="text-xs text-white/60">{project.year}</span>
        </div>

        <p className="mt-3 text-sm text-white/70 leading-relaxed">{project.desc}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {project.tags.map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
        </div>

        <div className="mt-6 text-sm text-white/70">
          <span className="underline decoration-white/20 underline-offset-4 group-hover:decoration-white/60">
            Click to view details →
          </span>
        </div>
      </div>
    </motion.button>
  );
}

function Modal({ open, onClose, project }) {
  return (
    <AnimatePresence>
      {open && project && (
        <>
          <motion.div
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={onClose}
          />
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
          >
            <div
              className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0B1220] p-6 shadow-2xl shadow-black/50"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl md:text-2xl font-semibold">{project.title}</h3>
                  <p className="mt-2 text-sm text-white/70">{project.subtitle}</p>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
                >
                  Close
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-xs text-white/60">Problem</div>
                  <div className="mt-2 text-sm text-white/80 leading-relaxed">
                    {project.problem}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-xs text-white/60">Solution</div>
                  <div className="mt-2 text-sm text-white/80 leading-relaxed">
                    {project.solution}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs text-white/60">Impact</div>
                <ul className="mt-2 list-disc pl-5 text-sm text-white/80 space-y-1">
                  {project.impact.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {project.tags.map((t) => (
                  <Pill key={t}>{t}</Pill>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={project.live || "#"}
                  onClick={(e) => !project.live && e.preventDefault()}
                  className="rounded-2xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-cyan-300 transition"
                >
                  Live Demo
                </a>
                <a
                  href={project.github || "#"}
                  onClick={(e) => !project.github && e.preventDefault()}
                  className="rounded-2xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold hover:bg-white/10 transition"
                >
                  GitHub
                </a>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  const sectionIds = useMemo(
    () => ["home", "about", "skills", "experience", "education", "certifications", "projects", "contact"],
    []
  );
  const active = useActiveSection(sectionIds);
  const progress = useScrollProgress();

  const [selected, setSelected] = useState(null);

  const projects = useMemo(
    () => [
      {
        title: "ETL Superstore Pipeline",
        year: "2025",
        desc: "End-to-end ETL dari raw CSV → cleaning → agregasi (category/region/segment) → output analytics-ready untuk dashboard.",
        subtitle: "ETL + Analytics-ready dataset",
        problem:
          "Data penjualan mentah sulit dianalisis karena format tanggal, missing value, dan belum ada agregasi per dimensi bisnis.",
        solution:
          "Membangun pipeline transform (cleaning, typing date, grouping) dan menghasilkan dataset siap visualisasi (category/region/segment).",
        impact: [
          "Dataset siap dipakai untuk dashboard tanpa proses manual berulang",
          "Mudah menghasilkan top products & performance per region/segment",
          "Struktur output konsisten untuk reporting",
        ],
        tags: ["ETL", "SQL", "Analytics"],
        live: "",
        github: "",
      },
      {
        title: "RuangHuni – Fake Listing Detection",
        year: "2025",
        desc: "Deteksi listing kos palsu (text+image) terintegrasi ke web (FastAPI /predict). Fokus keamanan & validasi input listing.",
        subtitle: "Multimodal (text+image) + FastAPI integration",
        problem:
          "Listing palsu menipu pengguna; verifikasi manual lambat dan sulit mendeteksi indikasi dari judul + gambar.",
        solution:
          "Model multimodal (BERT + CNN) dan integrasi ke sistem via API /predict untuk memberi flag otomatis.",
        impact: [
          "Membantu screening listing sebelum dipublish",
          "Mengurangi risiko penipuan berbasis pola teks & visual",
          "Siap dipakai sebagai modul deteksi di aplikasi",
        ],
        tags: ["Multimodal", "FastAPI", "ResNet/BERT"],
        live: "",
        github: "",
      },
      {
        title: "Airflow + MinIO Data Lake",
        year: "2025",
        desc: "Pipeline bronze/silver/gold menggunakan Airflow DAG + object storage MinIO + Postgres untuk metadata & serving.",
        subtitle: "Orchestrated pipelines + object storage",
        problem:
          "Data pipeline butuh orchestration dan penyimpanan yang rapi agar proses ETL bisa diulang dan diaudit.",
        solution:
          "Membangun DAG ingestion dan transform bertahap (bronze/silver/gold) dengan MinIO sebagai data lake.",
        impact: [
          "Pipeline terjadwal & mudah dimonitor (retry/log)",
          "Struktur data lake lebih rapi untuk analitik",
          "Mudah di-extend untuk dataset lain",
        ],
        tags: ["Airflow", "MinIO", "Docker"],
        live: "",
        github: "",
      },
      {
        title: "Threat Intel Dashboard",
        year: "2025",
        desc: "Dashboard monitoring threat intelligence: severity, source, discovered time, dan ringkasan KPI untuk tim security.",
        subtitle: "Security monitoring dashboard",
        problem: "Threat intel tersebar; sulit bikin ringkasan cepat untuk kondisi keamanan.",
        solution:
          "Membuat dashboard dengan KPI dan daftar threat terstruktur untuk monitoring & decision-making.",
        impact: [
          "Ringkasan KPI mempercepat situational awareness",
          "Mendukung prioritas mitigasi berbasis severity",
          "Tampilan rapi untuk kebutuhan manajemen",
        ],
        tags: ["Security", "Dashboard", "Monitoring"],
        live: "",
        github: "",
      },
    ],
    []
  );

  // ESC to close modal
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const linkClass = (id) =>
    `text-sm transition ${active === id ? "text-white" : "text-white/70 hover:text-white"}`;

  return (
    <div className="min-h-screen bg-[#070A12] text-white">
      {/* background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="absolute top-[35%] right-[-140px] h-[420px] w-[420px] rounded-full bg-white/10 blur-3xl" />
      </div>

      {/* top progress */}
      <div className="fixed left-0 top-0 z-[80] h-[2px] w-full bg-transparent">
        <div className="h-full bg-cyan-400" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070A12]/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#home" className="font-semibold tracking-tight">
            Fahmi<span className="text-white/60">.dev</span>
          </a>

          <nav className="hidden items-center gap-7 md:flex">
            <a className={linkClass("about")} href="#about">About</a>
            <a className={linkClass("skills")} href="#skills">Skills</a>
            <a className={linkClass("experience")} href="#experience">Experience</a>
            <a className={linkClass("education")} href="#education">Education</a>
            <a className={linkClass("certifications")} href="#certifications">Certifications</a>
            <a className={linkClass("projects")} href="#projects">Projects</a>
            <a className={linkClass("contact")} href="#contact">Contact</a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="/cv/Fahmi_Agus_Sulistio_CV.pdf"
              download
              className="hidden md:inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10 transition"
            >
              Download CV <span className="text-white/60">↓</span>
            </a>

            <a
              href="#contact"
              className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10 transition"
            >
              Let’s talk
            </a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section
        id="home"
        className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight">
            Fahmi Agus Sulistio
          </h1>
          <p className="mt-4 text-white/70">Data Enthusiast • AI • Cyber Security</p>

          <div className="mt-7 flex flex-wrap gap-2">
            <Pill>Machine Learning</Pill>
            <Pill>Docker</Pill>
            <Pill>Data</Pill>
            <Pill>Security</Pill>
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href="#projects"
              className="rounded-2xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-black hover:bg-cyan-300 transition"
            >
              View Projects
            </a>

            <a
              href="/cv/Fahmi_Agus_Sulistio_CV.pdf"
              download
              className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold hover:bg-white/10 transition"
            >
              Download CV
            </a>

            <a
              href="#contact"
              className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold hover:bg-white/10 transition"
            >
              Contact
            </a>
          </div>

          <div className="mt-10 text-xs text-white/50">Tip: click a project card to open details.</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="relative h-[420px] md:h-[520px] rounded-3xl border border-white/10 bg-[#0B1220] overflow-hidden shadow-2xl shadow-black/40"
        >
          {/* glow overlay */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -inset-24 rounded-full bg-cyan-500/10 blur-3xl" />
          </div>

          <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 1.5]}>
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 5, 5]} intensity={1.1} />
            <ProfileCard3D imgUrl="/profile.jpg" />
            <Environment preset="city" />
            <OrbitControls enableZoom={false} enablePan={false} />
          </Canvas>
        </motion.div>
      </section>

      {/* ABOUT */}
      <section id="about" className="mx-auto max-w-6xl px-6 py-16">
        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-90px" }}
          transition={{ duration: 0.45 }}
          className="text-2xl md:text-4xl font-semibold tracking-tight"
        >
          About
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-90px" }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="mt-4 max-w-2xl text-sm md:text-base text-white/70 leading-relaxed"
        >
          Fresh Graduated of Information System in Telkom University that is a fast-learner, hungry of learning, communicative, and adaptive person. Looking for any opportunity that will develop myself professionally. Field of interests: Data Engineer, Data Analyst, Web Development.
        </motion.p>
      </section>

      {/* SKILLS */}
      <section id="skills" className="mx-auto max-w-6xl px-6 py-16">
        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-90px" }}
          transition={{ duration: 0.45 }}
          className="text-2xl md:text-4xl font-semibold tracking-tight"
        >
          Skills
        </motion.h2>
        <p className="mt-4 text-sm md:text-base text-white/70 max-w-2xl">
          Tools I use to build pipelines, ML systems, and clean products.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Data Engineering",
              items: ["Python", "SQL", "Airflow", "Docker", "MinIO", "Postgres", "Databricks"],
            },
            {
              title: "AI / ML",
              items: ["PyTorch", "BERT/IndoBERT", "ResNet18", "Multimodal", "FastAPI", "Grad-CAM", "t-SNE"],
            },
            {
              title: "Frontend / Product",
              items: ["React", "TailwindCSS", "Three.js (R3F)", "Framer Motion", "REST API"],
            },
          ].map((box) => (
            <motion.div
              key={box.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-90px" }}
              transition={{ duration: 0.45 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition"
            >
              <div className="font-semibold">{box.title}</div>
              <div className="mt-4 flex flex-wrap gap-2">
                {box.items.map((x) => (
                  <Pill key={x}>{x}</Pill>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" className="mx-auto max-w-6xl px-6 py-16">
        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-90px" }}
          transition={{ duration: 0.45 }}
          className="text-2xl md:text-4xl font-semibold tracking-tight"
        >
          Experience
        </motion.h2>

        <div className="mt-10 space-y-4">
          {[
            {
              role: "Data Engineer Intern",
              org: "Secretariat General – House of Representatives (DPR RI)",
              time: "Feb – Jun 2024",
              points: [
                "Built data & asset inventory workflow for ~500 outdoor access points + server-room assets",
                "Supported web redesign & internal portal modules for operations visibility",
                "Executed ETL process and data warehousing using Linux Ubuntu on VMware; ran Big Data processes using Apache Hadoop & Hive",
              ],
            },
            {
              role: "Dashboard / Data Analyst Intern",
              org: "Telkom University (FRI)",
              time: "2024",
              points: [
                "Built P2MW FRI 2024 Funding Selection Dashboard for real-time tracking & reporting",
                "Built Student Achievement Dashboard to centralize and visualize accomplishments",
              ],
            },
            {
              role: "Project: RuangHuni (Thesis + Paper)",
              org: "Multimodal Fake Listing Detection",
              time: "2025",
              points: [
                "Trained multimodal model (text+image) and integrated via FastAPI /predict",
                "Added Grad-CAM, ROC-AUC, and evaluation reporting for publication needs",
              ],
            },
          ].map((e) => (
            <motion.div
              key={e.role}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-90px" }}
              transition={{ duration: 0.45 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold">{e.role}</div>
                  <div className="text-sm text-white/70">{e.org}</div>
                </div>
                <div className="text-xs text-white/60">{e.time}</div>
              </div>

              <ul className="mt-4 list-disc pl-5 text-sm text-white/75 space-y-1">
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* EDUCATION */}
      <section id="education" className="mx-auto max-w-6xl px-6 py-16">
        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-90px" }}
          transition={{ duration: 0.45 }}
          className="text-2xl md:text-4xl font-semibold tracking-tight"
        >
          Education
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-90px" }}
          transition={{ duration: 0.45 }}
          className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8 hover:bg-white/10 transition"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold">Telkom University</h3>
              <p className="mt-1 text-sm text-white/70">
                Information Systems • CGPA 3.65 / 4.00
              </p>
            </div>
            <span className="text-xs text-white/60">2021 – 2025</span>
          </div>

          <div className="mt-6">
            <div className="text-xs uppercase tracking-wide text-white/60">
              Relevant Coursework
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                "Web Application Development",
                "Analysis & Design of Information Systems",
                "Enterprise Application Integration",
                "Data Warehouse & Business Intelligence",
                "Data Engineering",
              ].map((c) => (
                <Pill key={c}>{c}</Pill>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-xs text-white/60">Scholarships & Programs</div>
              <ul className="mt-2 list-disc pl-5 text-sm text-white/80 space-y-1">
                <li>Bank Indonesia Scholarship Awardee</li>
                <li>Indonesian Billionaire School Foundation Participant (2021)</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-xs text-white/60">Thesis & Publication</div>
              <ul className="mt-2 list-disc pl-5 text-sm text-white/80 space-y-1">
                <li>
                  Thesis: <em>Detecting Fake Boarding House Listings Using Multimodal Deep Learning</em>
                </li>
                <li>
                  Published at IEEE International Conference on Industry 4.0, AI and Communications Technology (2025)
                </li>
              </ul>
            </div>
          </div>
        </motion.div>
      </section>

              
      {/* CERTIFICATIONS */}
<section id="certifications" className="mx-auto max-w-6xl px-6 py-16">
  <motion.h2
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-90px" }}
    transition={{ duration: 0.45 }}
    className="text-2xl md:text-4xl font-semibold tracking-tight"
  >
    Certifications
  </motion.h2>

  <p className="mt-4 text-sm md:text-base text-white/70 max-w-2xl">
    Verified certifications and competency acknowledgements from academic institutions, government bodies, and industry partners.
  </p>

  <div className="mt-10 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
    {[
      {
        year: "2024",
        title: "English Proficiency Test (EPrT)",
        org: "Telkom University",
        note: "Score: 523",
        img: "/certifications/eprt.jpg",
      },
      {
        year: "2024",
        title: "Public Speaking",
        org: "Badan Nasional Sertifikasi Profesi (BNSP)",
        img: "/certifications/public.jpg",
      },
      {
        year: "2024",
        title: "Data Engineer",
        org: "LSP Informatika – BNSP",
        img: "/certifications/Data Engineer.jpg",
      },
      {
        year: "2025",
        title: "IEEE International Conference Paper",
        org: "IAICT 2025",
        img: "/certifications/conferencee.jpg",
      },
      {
        year: "2025",
        title: "Python Basic",
        org: "HackerRank",
        img: "/certifications/python.jpg",
      },
      {
        year: "2025",
        title: "SQL Basic",
        org: "HackerRank",
        img: "/certifications/sql.jpg",
      },
      {
        year: "2024",
        title: "MSIB Kampus Merdeka",
        org: "Kampus Merdeka",
        img: "/certifications/msib.jpg",
      },
      {
        year: "2024",
        title: "IT Data Engineer",
        org: "Secretariat General DPR RI",
        img: "/certifications/dpr.jpg",
      },
      
    ].map((c) => (
      <motion.div
        key={c.title}
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-90px" }}
        transition={{ duration: 0.45 }}
        className="group rounded-2xl border border-white/10 bg-white/5 overflow-hidden hover:bg-white/10 transition"
      >
        {/* Image */}
        <div className="relative overflow-hidden">
          <img
            src={c.img}
            alt={c.title}
            className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition" />
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="text-xs text-white/60">{c.year}</div>
          <div className="mt-1 font-semibold">{c.title}</div>
          <div className="text-sm text-white/70">{c.org}</div>
          {c.note && (
            <div className="mt-1 text-xs text-cyan-400">{c.note}</div>
          )}
        </div>
      </motion.div>
    ))}
  </div>
</section>

      {/* PROJECTS */}
      <section id="projects" className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-90px" }}
              transition={{ duration: 0.45 }}
              className="text-2xl md:text-4xl font-semibold tracking-tight"
            >
              Projects
            </motion.h2>
            <p className="mt-3 text-sm md:text-base text-white/70">
              4 highlights — problem → solution → impact. (Click a card)
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {projects.map((p) => (
            <ProjectCard key={p.title} project={p} onOpen={setSelected} />
          ))}
        </div>
      </section>

      {/* CONTACT */}
<section id="contact" className="mx-auto max-w-6xl px-6 py-16">
  <motion.h2
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-90px" }}
    transition={{ duration: 0.45 }}
    className="text-2xl md:text-4xl font-semibold tracking-tight"
  >
    Contact
  </motion.h2>

  <p className="mt-4 text-sm md:text-base text-white/70">
    Mau kolaborasi / opportunity? Klik salah satu di bawah atau kirim pesan.
  </p>

  <div className="mt-10 grid gap-6 md:grid-cols-2">
    {/* LEFT: ICON LINKS */}
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-90px" }}
      transition={{ duration: 0.45 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-6"
    >
      <div className="grid gap-3">
        {/* Email */}
        <a
          href="mailto:fhmiags@gmail.com"
          className="group flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3 hover:bg-white/5 transition"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
              <FiMail />
            </span>
            <div className="leading-tight">
              <div className="text-xs text-white/60">Email</div>
              <div className="text-sm font-medium">fhmiags@gmail.com</div>
            </div>
          </div>
          <span className="text-white/40 group-hover:text-white/70 transition">
            <FiExternalLink />
          </span>
        </a>

        {/* LinkedIn */}
        <a
          href="https://www.linkedin.com/in/fahmiaguss/"
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3 hover:bg-white/5 transition"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
              <FiLinkedin />
            </span>
            <div className="leading-tight">
              <div className="text-xs text-white/60">LinkedIn</div>
              <div className="text-sm font-medium">Fahmi Agus Sulistio</div>
            </div>
          </div>
          <span className="text-white/40 group-hover:text-white/70 transition">
            <FiExternalLink />
          </span>
        </a>

        {/* GitHub */}
        <a
          href="https://github.com/fhmiagus"
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3 hover:bg-white/5 transition"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
              <FiGithub />
            </span>
            <div className="leading-tight">
              <div className="text-xs text-white/60">GitHub</div>
              <div className="text-sm font-medium">fhmiagus</div>
            </div>
          </div>
          <span className="text-white/40 group-hover:text-white/70 transition">
            <FiExternalLink />
          </span>
        </a>
      </div>

      <div className="mt-4 text-xs text-white/50">
        .
      </div>
    </motion.div>

    {/* RIGHT: FORM */}
    <motion.form
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-90px" }}
      transition={{ duration: 0.45 }}
      onSubmit={(e) => e.preventDefault()}
      className="rounded-2xl border border-white/10 bg-white/5 p-6"
    >
      <div className="grid gap-4">
        <input
          className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-white/30"
          placeholder="Your name"
        />
        <input
          className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-white/30"
          placeholder="Email"
        />
        <textarea
          rows={4}
          className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-white/30"
          placeholder="Message"
        />
        <button className="rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-black hover:opacity-90">
          Send
        </button>
      </div>
    </motion.form>
  </div>
</section>

      <footer className="border-t border-white/10 px-6 py-10 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Fahmi Agus Sulistio
      </footer>

      <Modal open={!!selected} project={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
