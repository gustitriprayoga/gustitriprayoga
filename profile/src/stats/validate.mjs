// Validates and normalizes profile data so a typo fails the build loudly.
const LIMITS = { name: 80, handle: 40, headline: 120, tagline: 200, location: 120, availability: 60, label: 40, url: 500 };

function string(value, field, { max = 200, required = false } = {}) {
  if (value === null || value === undefined) {
    if (required) throw new Error(`profile.${field} is required.`);
    return null;
  }
  if (typeof value !== "string") throw new Error(`profile.${field} must be a string.`);
  const trimmed = value.trim();
  if (required && !trimmed) throw new Error(`profile.${field} is required.`);
  if (trimmed.length > max) throw new Error(`profile.${field} is longer than ${max} characters.`);
  return trimmed || null;
}

function list(value, field) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new Error(`profile.${field} must be an array.`);
  return value;
}

export function validateProfile(raw) {
  if (!raw || typeof raw !== "object") throw new Error("profile.json must contain an object.");
  const profile = {
    name: string(raw.name, "name", { max: LIMITS.name, required: true }),
    handle: string(raw.handle, "handle", { max: LIMITS.handle, required: true }),
    headline: string(raw.headline, "headline", { max: LIMITS.headline, required: true }),
    tagline: string(raw.tagline, "tagline", { max: LIMITS.tagline }),
    location: string(raw.location, "location", { max: LIMITS.location }),
    availability: string(raw.availability, "availability", { max: LIMITS.availability }),
    email: string(raw.email, "email", { max: LIMITS.url }),
    website: string(raw.website, "website", { max: LIMITS.url }),
    now: string(raw.now, "now", { max: LIMITS.tagline })
  };
  if (!/^[A-Za-z0-9-]{1,39}$/.test(profile.handle)) throw new Error("profile.handle is not a valid GitHub login.");

  profile.current = raw.current && typeof raw.current === "object"
    ? { role: string(raw.current.role, "current.role", { max: LIMITS.label }), company: string(raw.current.company, "current.company", { max: LIMITS.label }) }
    : null;

  profile.experience = list(raw.experience, "experience").map((entry, index) => ({
    role: string(entry?.role, `experience[${index}].role`, { max: LIMITS.name }) ?? "",
    company: string(entry?.company, `experience[${index}].company`, { max: LIMITS.name }),
    start: string(entry?.start, `experience[${index}].start`, { max: 10 }),
    end: string(entry?.end, `experience[${index}].end`, { max: 10 }),
    note: string(entry?.note, `experience[${index}].note`, { max: LIMITS.label })
  })).filter((entry) => entry.role || entry.company);

  profile.education = list(raw.education, "education").map((entry, index) => ({
    degree: string(entry?.degree, `education[${index}].degree`, { max: LIMITS.name }) ?? "",
    school: string(entry?.school, `education[${index}].school`, { max: LIMITS.name }),
    year: string(entry?.year, `education[${index}].year`, { max: 20 })
  })).filter((entry) => entry.degree || entry.school);

  profile.certifications = list(raw.certifications, "certifications").map((entry, index) => ({
    name: string(entry?.name, `certifications[${index}].name`, { max: 140 }) ?? "",
    issuer: string(entry?.issuer, `certifications[${index}].issuer`, { max: LIMITS.label }),
    year: string(entry?.year, `certifications[${index}].year`, { max: 10 })
  })).filter((entry) => entry.name);

  profile.projects = list(raw.projects, "projects").map((entry, index) => {
    const repo = string(entry?.repo, `projects[${index}].repo`, { max: 200 });
    if (repo && !/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error(`projects[${index}].repo must look like owner/name.`);
    return {
      name: string(entry?.name, `projects[${index}].name`, { max: LIMITS.name }) ?? "",
      description: string(entry?.description, `projects[${index}].description`, { max: 220 }) ?? "",
      stack: list(entry?.stack, `projects[${index}].stack`).map((tag) => string(tag, `projects[${index}].stack[]`, { max: LIMITS.label })).filter(Boolean),
      repo,
      url: string(entry?.url, `projects[${index}].url`, { max: LIMITS.url })
    };
  }).filter((entry) => entry.name);

  const auto = raw.projects_auto;
  profile.projects_auto = auto && typeof auto === "object"
    ? {
        enabled: Boolean(auto.enabled),
        limit: Number.isInteger(auto.limit) ? Math.min(Math.max(auto.limit, 1), 9) : 4,
        exclude: list(auto.exclude, "projects_auto.exclude").map((item) => String(item))
      }
    : { enabled: false, limit: 4, exclude: [] };

  const skills = raw.skills && typeof raw.skills === "object" ? raw.skills : {};
  profile.skills = {
    frameworks: list(skills.frameworks, "skills.frameworks").map((item) => String(item)).filter(Boolean),
    languages: list(skills.languages, "skills.languages").map((item) => String(item)).filter(Boolean),
    databases: list(skills.databases, "skills.databases").map((item) => String(item)).filter(Boolean),
    tools: list(skills.tools, "skills.tools").map((item) => String(item)).filter(Boolean)
  };

  profile.socials = list(raw.socials, "socials").map((entry, index) => {
    const url = string(entry?.url, `socials[${index}].url`, { max: LIMITS.url, required: true });
    if (!/^(https?:\/\/|mailto:)/.test(url)) throw new Error(`socials[${index}].url must start with http(s):// or mailto:.`);
    return {
      label: string(entry?.label, `socials[${index}].label`, { max: LIMITS.label }) ?? "Link",
      url,
      icon: string(entry?.icon, `socials[${index}].icon`, { max: LIMITS.label }),
      handle: string(entry?.handle, `socials[${index}].handle`, { max: 80 })
    };
  });

  return profile;
}