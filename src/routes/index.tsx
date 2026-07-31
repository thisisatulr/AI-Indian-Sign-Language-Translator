import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, Camera, Gauge, History, ShieldCheck, Type } from "lucide-react";
import heroImage from "@/assets/hero-signing.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SignSetu — AI Indian Sign Language Translator" },
      {
        name: "description",
        content:
          "Translate Indian Sign Language to text in real time with your webcam. Live predictions, confidence scores, sentence building and history.",
      },
      { property: "og:title", content: "SignSetu — AI Indian Sign Language Translator" },
      {
        property: "og:description",
        content:
          "Real-time Indian Sign Language recognition in the browser with live confidence scores and sentence building.",
      },
    ],
  }),
  component: Home,
});

const features = [
  {
    icon: Camera,
    title: "Live webcam capture",
    body: "Frames stream straight from your camera at a steady interval — no uploads, no waiting.",
  },
  {
    icon: Gauge,
    title: "Confidence you can see",
    body: "Every prediction ships with a calibrated confidence bar and runner-up candidates.",
  },
  {
    icon: Type,
    title: "Sentence builder",
    body: "Chain recognised signs into full sentences with space, backspace and one-tap copy.",
  },
  {
    icon: History,
    title: "Session history",
    body: "Review everything the model recognised, sorted by time and confidence.",
  },
  {
    icon: Activity,
    title: "Built for real rooms",
    body: "Tuned for varying light, backgrounds and hand positions found in everyday settings.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy first",
    body: "Frames are only captured while the camera is explicitly running.",
  },
];

function Home() {
  return (
    <div>
      <section className="glow-bg relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Real-time ISL recognition
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              Sign it. <span className="text-gradient">See it as text.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              SignSetu turns Indian Sign Language into readable sentences the moment you sign them —
              right in your browser, with confidence scores you can trust.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/translator"
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg transition-transform duration-200 hover:scale-[1.03]"
              >
                <Camera className="h-4 w-4" />
                Open live translator
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center rounded-xl border border-border px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-secondary"
              >
                How it works
              </Link>
            </div>

            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6">
              {[
                ["35+", "ISL signs"],
                ["<200ms", "Per frame"],
                ["100%", "In-browser capture"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="font-display text-2xl font-bold">{value}</dt>
                  <dd className="mt-1 text-xs text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-float">
            <img
              src={heroImage}
              alt="Hands performing an Indian Sign Language gesture with digital hand-tracking points overlaid"
              className="w-full rounded-3xl border border-border object-cover shadow-2xl"
              width={1280}
              height={960}
              loading="eager"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          Everything you need to hold a conversation
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="surface-panel p-6 transition-transform duration-300 hover:-translate-y-1"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary text-primary">
                <feature.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
