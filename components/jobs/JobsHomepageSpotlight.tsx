import Link from "next/link";

import type { PublicProductionJob } from "@/lib/public-graphql";
import {
  formatJobBenefit,
  jobIsFeatured,
  jobIsHomepageSpotlight,
  jobIsUrgent,
} from "@/lib/jobs-board-utils";
import { jobPostingTypeLabel } from "@/lib/jobs-filter-config";

type Props = {
  jobs: PublicProductionJob[];
};

function postingIcon(postingType: string): string {
  if (postingType === "QUICK_GIG") return "bi-lightning-charge";
  if (postingType === "SHOOT_CALL") return "bi-camera-reels";
  return "bi-briefcase";
}

export function JobsHomepageSpotlight({ jobs }: Props) {
  const spotlight = jobs.filter(jobIsHomepageSpotlight).slice(0, 8);
  if (spotlight.length === 0) return null;

  return (
    <section
      className="services section jobs-spotlight"
      aria-labelledby="jobs-spotlight-heading"
    >
      <div className="container" data-aos="fade-up">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-4">
          <div>
            <p className="text-uppercase small text-muted mb-1">Boosted</p>
            <h2 id="jobs-spotlight-heading" className="h3 mb-0">
              Job spotlight
            </h2>
          </div>
          <Link href="/jobs#open-roles" className="explore-btn d-inline-flex">
            All jobs
            <i className="bi bi-chevron-right" aria-hidden />
          </Link>
        </div>
        <div className="row g-3">
          {spotlight.map((job) => {
            const postingType = String(
              job.posting_type ?? "ROLE",
            ).toUpperCase();
            const typeLabel = jobPostingTypeLabel(postingType);
            const benefit = formatJobBenefit(job);
            const icon = postingIcon(postingType);
            const featured = jobIsFeatured(job);
            const meta = [
              job.location?.trim() || null,
              job.poster?.full_name?.trim() || null,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <div key={job.id} className="col-md-6 col-lg-4">
                <article
                  className={`offering-block jobs-spotlight-card h-100${
                    featured ? " is-featured" : ""
                  }`}
                >
                  {featured ? (
                    <span className="job-featured-edge" aria-label="Featured" />
                  ) : (
                    <div className="offering-indicator" />
                  )}
                  <div className="offering-icon-wrap" aria-hidden>
                    <i className={`bi ${icon}`} />
                  </div>
                  <div className="offering-body">
                    <div className="d-flex flex-wrap gap-2 jobs-spotlight-card__tags">
                      <span className="featured-tag">{typeLabel}</span>
                      {jobIsUrgent(job) ? (
                        <span className="featured-tag">Urgent</span>
                      ) : null}
                    </div>
                    <h3 className="h5 jobs-spotlight-card__title">
                      <Link href={`/jobs/${job.id}`}>{job.title}</Link>
                    </h3>
                    {benefit ? (
                      <p className="jobs-spotlight-card__benefit mb-0">
                        {benefit}
                      </p>
                    ) : null}
                    <p className="jobs-spotlight-card__meta text-muted small mb-0">
                      {meta || "Open on the jobs board"}
                    </p>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="explore-btn d-inline-flex jobs-spotlight-card__cta"
                    >
                      View role
                      <i className="bi bi-chevron-right" aria-hidden />
                    </Link>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
