import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  FileSearch,
  MessageCircle,
  Scale,
  LockKeyhole,
  Menu,
  X,
  Check,
} from "lucide-react";
import { useState } from "react";

function LandingPage({ onStart }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const start = () => {
    setMenuOpen(false);
    onStart();
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#202923]">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E5E2D9] bg-[#F7F5EF]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-10">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-3"
            aria-label="InsureMate home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16834B] text-white">
              <ShieldCheck size={23} />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              Insure<span className="text-[#16834B]">Mate</span>
            </span>
          </button>

          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-[#626B63] transition hover:text-[#16834B]">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-[#626B63] transition hover:text-[#16834B]">
              How it works
            </a>
            <a href="#about" className="text-sm text-[#626B63] transition hover:text-[#16834B]">
              About
            </a>
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <button onClick={start} className="text-sm font-semibold text-[#354239] transition hover:text-[#16834B]">
              Log in
            </button>
            <button
              onClick={start}
              className="rounded-lg bg-[#16834B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#116B3D]"
            >
              Get started <ArrowUpRight size={15} className="ml-1 inline" />
            </button>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-[#354239] md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-[#E5E2D9] bg-[#F7F5EF] px-5 py-5 md:hidden">
            <nav className="flex flex-col gap-5">
              <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
              <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
              <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
              <button onClick={start} className="rounded-lg bg-[#16834B] px-5 py-3 text-left font-semibold text-white">
                Log in / Get started
              </button>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:py-28">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#16834B]">
              <span className="h-2 w-2 rounded-full bg-[#16834B]" />
              UNDERSTAND YOUR INSURANCE
            </p>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-[62px]">
              Know what your insurance
              <span className="text-[#16834B]"> actually covers.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#687169] sm:text-lg">
              Insurance documents can be difficult to navigate. InsureMate
              helps you understand your coverage, identify exclusions and get
              clear answers from your own policy.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                onClick={start}
                className="rounded-lg bg-[#16834B] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#116B3D]"
              >
                Explore InsureMate <ArrowRight size={17} className="ml-2 inline" />
              </button>
              <a
                href="#how-it-works"
                className="text-sm font-semibold text-[#354239] transition hover:text-[#16834B]"
              >
                See how it works
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-[#E3E0D7] pt-6 text-xs text-[#687169]">
              <span className="flex items-center gap-2"><Check size={15} className="text-[#16834B]" /> Policy-based answers</span>
              <span className="flex items-center gap-2"><Check size={15} className="text-[#16834B]" /> Clear explanations</span>
              <span className="flex items-center gap-2"><Check size={15} className="text-[#16834B]" /> Side-by-side comparison</span>
            </div>
          </div>

          {/* Product interface preview */}
          <div className="relative">
            <div className="rounded-xl border border-[#DEDCD3] bg-white p-4 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#EAE8E1] pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#16834B]">INSUREMATE WORKSPACE</p>
                  <h2 className="mt-1 text-lg font-bold">Policy overview</h2>
                </div>
                <span className="rounded-md bg-[#EAF3EC] px-3 py-2 text-xs font-semibold text-[#16834B]">
                  Analysed
                </span>
              </div>

              <div className="mt-5 flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F1F4EC] text-[#16834B]">
                  <FileSearch size={22} />
                </div>
                <div>
                  <p className="font-bold">Your policy, simplified</p>
                  <p className="mt-1 text-xs text-[#788078]">An organised view of your insurance document</p>
                </div>
              </div>

              <div className="mt-5 rounded-lg bg-[#F7F6F1] p-4">
                <p className="text-xs font-bold text-[#687169]">POLICY SUMMARY</p>
                <p className="mt-2 text-sm leading-6 text-[#354239]">
                  Review the key details of your insurance policy, including
                  its coverage, premium, policy term and important conditions.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="border border-[#E8E6DF] p-3">
                  <p className="text-xs text-[#788078]">Coverage</p>
                  <p className="mt-1 text-sm font-bold">Key benefits</p>
                </div>
                <div className="border border-[#E8E6DF] p-3">
                  <p className="text-xs text-[#788078]">Policy details</p>
                  <p className="mt-1 text-sm font-bold">Terms & premium</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 border-t border-[#EAE8E1] pt-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF3EC] text-[#16834B]">
                  <MessageCircle size={17} />
                </div>
                <div>
                  <p className="text-sm font-bold">Ask InsureMate AI</p>
                  <p className="text-xs text-[#788078]">Get answers grounded in your policy</p>
                </div>
                <ArrowUpRight className="ml-auto text-[#16834B]" size={18} />
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-[#788078]">
              Illustrative preview of the InsureMate experience
            </p>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-y border-[#E5E2D9] bg-[#F0EFE8]">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-10 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.16em] text-[#16834B]">WHAT YOU CAN DO</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                A clearer view of your insurance.
              </h2>
              <p className="mt-4 leading-7 text-[#687169]">
                Explore the important details in your documents without
                searching through pages of complicated terminology.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-2">
              <article className="flex min-h-64 flex-col justify-between border border-[#DFDDD4] bg-[#F9F8F3] p-7">
                <FileSearch className="text-[#16834B]" size={25} />
                <div>
                  <h3 className="text-xl font-bold">Understand your policy</h3>
                  <p className="mt-3 max-w-md text-sm leading-7 text-[#687169]">
                    Upload a PDF and receive a structured explanation of
                    coverage, premiums, waiting periods and exclusions.
                  </p>
                </div>
              </article>

              <article className="flex min-h-64 flex-col justify-between border border-[#DFDDD4] bg-[#F9F8F3] p-7">
                <MessageCircle className="text-[#16834B]" size={25} />
                <div>
                  <h3 className="text-xl font-bold">Ask questions in plain language</h3>
                  <p className="mt-3 max-w-md text-sm leading-7 text-[#687169]">
                    Ask about your uploaded policy and receive answers based
                    on the information available in that document.
                  </p>
                </div>
              </article>

              <article className="flex min-h-64 flex-col justify-between border border-[#DFDDD4] bg-[#F9F8F3] p-7 md:col-span-2 md:flex-row md:items-end md:gap-10">
                <div className="max-w-md">
                  <Scale className="mb-7 text-[#16834B]" size={25} />
                  <h3 className="text-xl font-bold">Compare policies side by side</h3>
                  <p className="mt-3 text-sm leading-7 text-[#687169]">
                    Review important differences in benefits, premiums,
                    waiting periods and exclusions across uploaded policies.
                  </p>
                </div>
                <p className="mt-8 max-w-sm text-sm leading-7 text-[#687169] md:mt-0">
                  Make the details easier to review while keeping the original
                  policy documents as your source of information.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 lg:px-10 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#16834B]">THE PROCESS</p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                From policy document to better understanding.
              </h2>
              <p className="mt-5 leading-7 text-[#687169]">
                Start with the document you already have. InsureMate organises
                its information so you can explore the details more easily.
              </p>
              <button
                onClick={start}
                className="mt-8 rounded-lg bg-[#16834B] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#116B3D]"
              >
                Try InsureMate <ArrowRight size={16} className="ml-2 inline" />
              </button>
            </div>

            <div className="divide-y divide-[#E5E2D9] border-y border-[#E5E2D9]">
              {[
                ["01", "Upload your document", "Choose an insurance policy PDF from your device."],
                ["02", "Review the analysis", "Explore the extracted policy details and plain-language summary."],
                ["03", "Ask or compare", "Ask questions about the document or compare it with another policy."],
              ].map(([number, title, description]) => (
                <div key={number} className="grid grid-cols-[55px_1fr] gap-4 py-7">
                  <span className="text-sm font-bold text-[#16834B]">{number}</span>
                  <div>
                    <h3 className="font-bold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#687169]">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About / privacy */}
        <section id="about" className="bg-[#EAEDE5]">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 md:grid-cols-[1fr_auto] md:items-center lg:px-10">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#16834B]">
                <LockKeyhole size={17} /> Document-focused assistance
              </div>
              <h2 className="mt-4 max-w-2xl text-2xl font-extrabold sm:text-3xl">
                Understand the information in your policy with greater clarity.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#687169]">
                InsureMate is an informational tool. AI-generated explanations
                may be incomplete or inaccurate. Always refer to your original
                policy and confirm important decisions with your insurer.
              </p>
            </div>
            <button
              onClick={start}
              className="w-fit rounded-lg border border-[#16834B] px-6 py-4 text-sm font-semibold text-[#16834B] transition hover:bg-[#16834B] hover:text-white"
            >
              Open workspace <ArrowUpRight size={16} className="ml-2 inline" />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#202923] text-[#E9ECE6]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-9 md:flex-row md:items-center md:justify-between lg:px-10">
          <div>
            <p className="text-lg font-extrabold">
              Insure<span className="text-[#8BC49E]">Mate</span>
            </p>
            <p className="mt-2 text-xs text-[#B9C2B9]">
              Making insurance information easier to understand.
            </p>
          </div>
          <p className="max-w-md text-xs leading-6 text-[#B9C2B9]">
            InsureMate does not provide financial, legal or insurance advice.
            Verify policy details with your insurance provider.
          </p>
          <p className="text-xs text-[#B9C2B9]">© 2026 InsureMate</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;