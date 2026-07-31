import { Link } from "@tanstack/react-router";
import { Hand } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border/70">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-primary-foreground">
              <Hand className="h-5 w-5" />
            </span>
            <span className="font-display text-base font-bold">SignSetu</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Real-time Indian Sign Language recognition in the browser — built to make everyday
            conversations accessible for the Deaf and hard-of-hearing community.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Product</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/translator" className="transition-colors hover:text-foreground">
                Live Translator
              </Link>
            </li>
            <li>
              <Link to="/history" className="transition-colors hover:text-foreground">
                Prediction History
              </Link>
            </li>
            <li>
              <Link to="/about" className="transition-colors hover:text-foreground">
                About
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Accessibility</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Keyboard friendly</li>
            <li>High-contrast dark mode</li>
            <li>Screen-reader labels</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70 py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} SignSetu. Frames are processed only while the camera is on.
      </div>
    </footer>
  );
}

export default Footer;
