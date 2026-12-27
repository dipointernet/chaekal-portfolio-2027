(() => {
  const VALID_CATEGORIES = new Set([
    "professional-experience",
    "product-development",
    "brand-marketing",
    "creative-production",
    "independent-experiments",
    "personal-practice",
    "culture-event"
  ]);

  const VALID_TYPES = new Set([
    "employment",
    "client-project",
    "independent-project",
    "experiment",
    "personal-work",
    "event-concept"
  ]);

  const VALID_STATUSES = new Set([
    "completed",
    "in-progress",
    "experimental",
    "archived",
    "discontinued"
  ]);

  function validateEntries(rawEntries) {
    const errors = [];
    const valid = [];

    (rawEntries || []).forEach((entry, idx) => {
      if (!entry || typeof entry !== "object") {
        errors.push(`Entry[${idx}] is not an object`);
        return;
      }
      if (!entry.id || !entry.slug || !entry.title) {
        errors.push(`Entry[${idx}] missing id, slug, or title`);
        return;
      }
      if (!VALID_CATEGORIES.has(entry.category)) {
        errors.push(`Entry "${entry.id}" has invalid category: ${entry.category}`);
        return;
      }
      if (!VALID_TYPES.has(entry.type)) {
        errors.push(`Entry "${entry.id}" has invalid type: ${entry.type}`);
        return;
      }
      if (!VALID_STATUSES.has(entry.status)) {
        errors.push(`Entry "${entry.id}" has invalid status: ${entry.status}`);
        return;
      }
      if (entry.visibility !== "public" && entry.visibility !== "private") {
        errors.push(`Entry "${entry.id}" has invalid visibility: ${entry.visibility}`);
        return;
      }
      valid.push({
        ...entry,
        tags: Array.isArray(entry.tags) ? entry.tags : [],
        gallery: Array.isArray(entry.gallery) ? entry.gallery : []
      });
    });

    if (errors.length > 0) {
      console.warn("[CHAEKAL Archive Validation]", errors);
    }
    return valid;
  }

  const allValidated = validateEntries(window.CHAEKAL_ENTRIES);
  const publicEntries = allValidated.filter((e) => e.visibility === "public");
  const collections = [...(window.CHAEKAL_COLLECTIONS || [])].sort((a, b) => a.order - b.order);
  const collectionMap = Object.fromEntries(collections.map((c) => [c.id, c]));

  function getPublicEntries() {
    return publicEntries;
  }

  function getEntryBySlug(slug) {
    return publicEntries.find((e) => e.slug === slug) || null;
  }

  function getEntryById(id) {
    return publicEntries.find((e) => e.id === id) || null;
  }

  function getCollection(categoryId) {
    return collectionMap[categoryId] || null;
  }

  function getRelatedEntries(entry) {
    const ids = new Set([...(entry.relatedProjects || []), ...(entry.relatedExperience || [])]);
    return Array.from(ids).map(getEntryById).filter(Boolean);
  }

  function getYears() {
    const ys = new Set(publicEntries.map((e) => e.year).filter(Boolean));
    return Array.from(ys).sort((a, b) => b - a);
  }

  function filterAndSortEntries({
    category = "all",
    year = "all",
    type = "all",
    status = "all",
    query = "",
    sort = "newest"
  } = {}) {
    const q = query.trim().toLowerCase();

    const filtered = publicEntries.filter((e) => {
      if (category !== "all" && e.category !== category) return false;
      if (year !== "all" && String(e.year) !== String(year)) return false;
      if (type !== "all" && e.type !== type) return false;
      if (status !== "all" && e.status !== status) return false;
      if (q) {
        const hay = [
          e.title,
          e.shortDescription,
          e.description,
          e.organization,
          e.role,
          String(e.year),
          ...(e.tags || [])
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sort === "priority") {
        const ordA = collectionMap[a.category]?.order ?? 99;
        const ordB = collectionMap[b.category]?.order ?? 99;
        if (ordA !== ordB) return ordA - ordB;
        return (b.year || 0) - (a.year || 0);
      }
      if (sort === "oldest") {
        return (a.year || 0) - (b.year || 0);
      }
      // default: newest first
      return (b.year || 0) - (a.year || 0);
    });
  }

  function getCVData() {
    const cvEntries = publicEntries.filter((e) => e.showOnCV);
    const experience = cvEntries
      .filter((e) => e.category === "professional-experience")
      .sort((a, b) => (b.year || 0) - (a.year || 0));
    const selectedProjects = cvEntries
      .filter((e) => e.category !== "professional-experience")
      .sort((a, b) => (b.year || 0) - (a.year || 0));
    return { experience, selectedProjects };
  }

  function getSpatialWorks() {
    return publicEntries
      .filter((e) => e.spatialEnabled && Array.isArray(e.gallery) && e.gallery.length > 0)
      .flatMap((e) =>
        e.gallery.map((img, i) => ({
          img,
          title: e.title,
          client: e.organization || e.role || "",
          year: String(e.year),
          tag: e.tags[0] || e.classification,
          slug: e.slug,
          idx: i
        }))
      );
  }

  window.ArchiveAPI = {
    collections,
    getPublicEntries,
    getEntryBySlug,
    getEntryById,
    getCollection,
    getRelatedEntries,
    getYears,
    filterAndSortEntries,
    getCVData,
    getSpatialWorks
  };
})();
