import Link from "next/link";

import type { PublicProductionJob } from "@/lib/public-graphql";
import { jobIsHomepageSpotlight, jobIsUrgent } from "@/lib/jobs-board-utils";
import { jobPostingTypeLabel } from "@/lib/jobs-filter-config";

type Props = {
  jobs: PublicProductionJob[];
};

export function JobsHomepageSpotlight({ jobs }: Props) {
  const spotlight = jobs.filter(jobIsHomepageSpotlight).slice(0, 6);
  if (spotlight.length === 0) return null;

  return (
    <section
      className="services section"
      aria-labelledby="jobs-spotlight-heading"
    >
      <div className="container" data-aos="fade-up">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-4">
          <div>
            <p className="text-uppercase small text-muted mb-1">Boosted</p>
            <h2 id="jobs-spotlight-heading" className="h3 mb-0">
              Homepage spotlight
            </h2>
          </div>
          <Link href="/jobs#open-roles" className="explore-btn d-inline-flex">
            All jobs
            <i className="bi bi-chevron-right" aria-hidden />
          </Link>
        </div>
        <div className="row g-3">
          {spotlight.map((job) => {
            const typeLabel = jobPostingTypeLabel(
              String(job.posting_type ?? "ROLE").toUpperCase(),
            );
            return (
              <div key={job.id} className="col-md-6 col-lg-4">
                <article className="offering-block h-100">
                  <div className="offering-body">
                    <div className="d-flex flex-wrap gap-2 mb-2">
                      <span className="featured-tag">Spotlight</span>
                      <span className="featured-tag">{typeLabel}</span>
                      {jobIsUrgent(job) ? (
                        <span className="featured-tag">Urgent hiring</span>
                      ) : null}
                    </div>
                    <h3 className="h5">
                      <Link href={`/jobs/${job.id}`}>{job.title}</Link>
                    </h3>
                    {job.location ? (
                      <p className="text-muted small mb-0">
                        <i className="bi bi-geo-alt" aria-hidden />{" "}
                        {job.location}
                      </p>
                    ) : null}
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
