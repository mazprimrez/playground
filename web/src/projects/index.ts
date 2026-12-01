import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/** Every project in the portfolio. Add one: an entry here + its page in projects/<slug>/ (+ its API in app.py). */
export type ProjectInfo = {
  slug: string;                 // URL /projects/<slug>; also the API prefix /api/<slug>
  title: string;
  tagline: string;
  tags: string[];
  stat: { label: string; value: string };
  Page: LazyExoticComponent<ComponentType>;
};

/** lazy(), but if the page's file is gone (a deploy happened while this tab was open), reload once to get the new
 *  build instead of leaving a blank page. The flag stops a reload loop if the file is really broken. */
function lazyPage(load: () => Promise<{ default: ComponentType }>) {
  return lazy(() =>
    load().then(
      (mod) => {
        sessionStorage.removeItem("reloaded-for-chunk");
        return mod;
      },
      (err) => {
        if (!sessionStorage.getItem("reloaded-for-chunk")) {
          sessionStorage.setItem("reloaded-for-chunk", "1");
          window.location.reload();
          return new Promise<never>(() => {});    // keep showing "Loading…" until the reload
        }
        throw err;
      },
    ),
  );
}

export const REPO_URL = "https://github.com/mazprimrez/playground";

export const PROJECTS: ProjectInfo[] = [
  {
    slug: "genrec",
    title: "GenRec: an LLM that recommends movies",
    tagline:
      "Qwen2.5-0.5B fine-tuned to know 4,000 recent movies (2010-2023) and predict what a user watches next, " +
      "compared with SASRec, TensorFlow Recommenders and simple baselines.",
    tags: ["LLM fine-tuning", "Recommender systems", "PyTorch", "FastAPI"],
    stat: { label: "HR@10 on 1,000 test users", value: "LLM 0.152 · SASRec 0.182 · popularity 0.088" },
    Page: lazyPage(() => import("./genrec/GenrecPage")),
  },
];
