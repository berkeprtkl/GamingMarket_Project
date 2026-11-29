export const PC_SLOTS = [
  { key: "cpu", required: true },
  { key: "motherboard", required: true },
  { key: "ram", required: true },
  { key: "gpu", required: true },
  { key: "ssd", required: true },
  { key: "psu", required: true },
  { key: "case", required: true },
  { key: "cooling", required: false },
];

const BASE_SYSTEM_WATTS = 75;

function fullText(p) {
  return `${p?.name || ""} ${p?.shortDescription || ""} ${p?.technicalDetails || ""} ${p?.details || ""}`.toUpperCase();
}

export function extractSpecs(product) {
  if (!product) return {};
  const text = fullText(product);
  const sub = String(product.subCategory || "").toLowerCase();

  const specs = {
    socket: null,
    ramType: null,
    formFactor: null,
    watts: null,
  };

  // Socket detection
  if (/\bAM5\b|\bB650\b|\bX670\b|\bX870\b|\bA620\b|RYZEN\s+[3579]\s+[789]\d{3}/i.test(text)) {
    specs.socket = "AM5";
  } else if (/\bAM4\b|\bB550\b|\bX570\b|\bB450\b|\bA520\b|RYZEN\s+[3579]\s+[35]\d{3}/i.test(text)) {
    specs.socket = "AM4";
  } else if (/\bLGA\s*1700\b|\bH610\b|\bB660\b|\bB760\b|\bZ690\b|\bZ790\b|I[3579]-1[234]\d{3}/i.test(text)) {
    specs.socket = "LGA1700";
  } else if (/\bLGA\s*1851\b|\bZ890\b|\bB860\b|CORE\s+ULTRA/i.test(text)) {
    specs.socket = "LGA1851";
  } else if (/\bLGA\s*1200\b|\bH510\b|\bB560\b|\bZ590\b|I[3579]-1[01]\d{3}/i.test(text)) {
    specs.socket = "LGA1200";
  }

  // RAM generation detection
  if (/\bDDR5\b|\bD5\b/i.test(text)) {
    specs.ramType = "DDR5";
  } else if (/\bDDR4\b|\bD4\b/i.test(text)) {
    specs.ramType = "DDR4";
  } else if (sub === "motherboard") {
    if (specs.socket === "AM5" || specs.socket === "LGA1851") specs.ramType = "DDR5";
    else if (specs.socket === "AM4" || specs.socket === "LGA1200") specs.ramType = "DDR4";
    else if (specs.socket === "LGA1700") specs.ramType = "DDR4";
  } else if (sub === "ram") {
    const mhzMatch = text.match(/(\d{4})\s*MHZ/);
    if (mhzMatch) {
      specs.ramType = Number(mhzMatch[1]) >= 4800 ? "DDR5" : "DDR4";
    } else {
      specs.ramType = "DDR4";
    }
  }

  // Form factor detection
  if (/\bMINI[-\s]?ITX\b|\bITX\b/i.test(text) && !/\bATX\b/i.test(text)) {
    specs.formFactor = "ITX";
  } else if (/\bMICRO[-\s]?ATX\b|\bMATX\b|M-K|M-A|M-PRO/i.test(text)) {
    specs.formFactor = "mATX";
  } else if (/\bATX\b|MID[-\s]?TOWER|FULL[-\s]?TOWER/i.test(text)) {
    specs.formFactor = "ATX";
  }

  // Wattage / TDP detection
  if (sub === "psu") {
    const wMatch = text.match(/(\d{3,4})\s*W/);
    specs.watts = wMatch ? Number(wMatch[1]) : 650;
  } else if (sub === "cpu") {
    const tdpMatch = text.match(/(\d{2,3})\s*W\s*TDP|TDP[:\s]*(\d{2,3})\s*W/);
    if (tdpMatch) {
      specs.watts = Number(tdpMatch[1] || tdpMatch[2]);
    } else if (/I9|RYZEN\s*9/i.test(text)) {
      specs.watts = 145;
    } else if (/I7|RYZEN\s*7/i.test(text)) {
      specs.watts = 105;
    } else {
      specs.watts = 65;
    }
  } else if (sub === "gpu") {
    if (/4090|7900\s*XTX/i.test(text)) specs.watts = 450;
    else if (/4080|7900\s*XT/i.test(text)) specs.watts = 320;
    else if (/4070\s*TI|3080|7800/i.test(text)) specs.watts = 285;
    else if (/4070|3070|6700/i.test(text)) specs.watts = 210;
    else if (/3060\s*TI|4060\s*TI/i.test(text)) specs.watts = 180;
    else if (/3060/i.test(text)) specs.watts = 170;
    else if (/3050|6600/i.test(text)) specs.watts = 130;
    else if (/4060/i.test(text)) specs.watts = 115;
    else specs.watts = 170;
  }

  return specs;
}

export function isCandidateCompatible(slotKey, candidate, currentBuild) {
  const candSpecs = extractSpecs(candidate);
  const cpuSpecs = currentBuild.cpu ? extractSpecs(currentBuild.cpu) : null;
  const mbSpecs = currentBuild.motherboard ? extractSpecs(currentBuild.motherboard) : null;
  const ramSpecs = currentBuild.ram ? extractSpecs(currentBuild.ram) : null;

  if (slotKey === "cpu" && mbSpecs?.socket && candSpecs.socket) {
    return candSpecs.socket === mbSpecs.socket;
  }
  if (slotKey === "motherboard") {
    if (cpuSpecs?.socket && candSpecs.socket && candSpecs.socket !== cpuSpecs.socket) {
      return false;
    }
    if (ramSpecs?.ramType && candSpecs.ramType && candSpecs.ramType !== ramSpecs.ramType) {
      return false;
    }
  }
  if (slotKey === "ram" && mbSpecs?.ramType && candSpecs.ramType) {
    return candSpecs.ramType === mbSpecs.ramType;
  }
  if (slotKey === "psu") {
    const est = calculateBuildWatts({ ...currentBuild, psu: candidate });
    return !candSpecs.watts || candSpecs.watts >= est.estimatedWatts;
  }
  return true;
}

export function calculateBuildWatts(build) {
  const cpuW = build.cpu ? extractSpecs(build.cpu).watts || 65 : 0;
  const gpuW = build.gpu ? extractSpecs(build.gpu).watts || 170 : 0;
  const hasCoreParts = Boolean(build.cpu || build.gpu || build.motherboard);
  const estimatedWatts = hasCoreParts ? cpuW + gpuW + BASE_SYSTEM_WATTS : 0;
  const recommendedPsu = estimatedWatts > 0 ? Math.ceil((estimatedWatts * 1.25) / 50) * 50 : 0;
  const psuWatts = build.psu ? extractSpecs(build.psu).watts || 650 : 0;

  return { estimatedWatts, recommendedPsu, psuWatts };
}

export function evaluateCompatibility(build, t) {
  const errors = [];
  const warnings = [];

  const cpuSpecs = build.cpu ? extractSpecs(build.cpu) : null;
  const mbSpecs = build.motherboard ? extractSpecs(build.motherboard) : null;
  const ramSpecs = build.ram ? extractSpecs(build.ram) : null;
  const caseSpecs = build.case ? extractSpecs(build.case) : null;

  if (cpuSpecs?.socket && mbSpecs?.socket && cpuSpecs.socket !== mbSpecs.socket) {
    errors.push(
      t("pcBuilder.errSocket", {
        cpuSocket: cpuSpecs.socket,
        mbSocket: mbSpecs.socket,
      })
    );
  }

  if (mbSpecs?.ramType && ramSpecs?.ramType && mbSpecs.ramType !== ramSpecs.ramType) {
    errors.push(
      t("pcBuilder.errRam", {
        mbRam: mbSpecs.ramType,
        ramType: ramSpecs.ramType,
      })
    );
  }

  if (mbSpecs?.formFactor === "ATX" && caseSpecs?.formFactor && caseSpecs.formFactor !== "ATX") {
    warnings.push(t("pcBuilder.warnFormFactor"));
  }

  const { estimatedWatts, recommendedPsu, psuWatts } = calculateBuildWatts(build);
  if (build.psu && estimatedWatts > 0) {
    if (psuWatts < estimatedWatts) {
      errors.push(
        t("pcBuilder.errPsuLow", {
          psuWatts,
          estimatedWatts,
        })
      );
    } else if (psuWatts < recommendedPsu) {
      warnings.push(
        t("pcBuilder.warnPsuTight", {
          psuWatts,
          recommendedPsu,
        })
      );
    }
  }

  return {
    errors,
    warnings,
    isCompatible: errors.length === 0,
    estimatedWatts,
    recommendedPsu,
    psuWatts,
  };
}

const PURPOSE_WEIGHTS = {
  esports: { cpu: 0.24, gpu: 0.34, motherboard: 0.12, ram: 0.08, ssd: 0.07, psu: 0.06, case: 0.06, cooling: 0.03 },
  gaming: { cpu: 0.18, gpu: 0.42, motherboard: 0.11, ram: 0.08, ssd: 0.07, psu: 0.06, case: 0.05, cooling: 0.03 },
  workstation: { cpu: 0.28, gpu: 0.28, motherboard: 0.12, ram: 0.11, ssd: 0.08, psu: 0.05, case: 0.05, cooling: 0.03 },
};

function pickClosestToTarget(list, targetPrice) {
  if (!list.length) return null;
  const sorted = [...list].sort((a, b) => Number(a.price) - Number(b.price));
  // Prefer highest-value product at or below targetPrice * 1.15, else cheapest
  const underBudget = sorted.filter((p) => Number(p.price) <= targetPrice * 1.15);
  if (underBudget.length > 0) {
    return underBudget[underBudget.length - 1];
  }
  return sorted[0];
}

export function autoBuildPC(allComponents, budget, purpose = "gaming") {
  const weights = PURPOSE_WEIGHTS[purpose] || PURPOSE_WEIGHTS.gaming;
  const inStock = allComponents.filter((p) => typeof p.stock !== "number" || p.stock > 0);
  const bySub = (sub) => inStock.filter((p) => String(p.subCategory || "").toLowerCase() === sub);

  const build = {};

  // 1. Pick CPU first
  build.cpu = pickClosestToTarget(bySub("cpu"), budget * weights.cpu);

  // 2. Pick compatible Motherboard
  const mbPool = bySub("motherboard").filter((mb) => isCandidateCompatible("motherboard", mb, build));
  build.motherboard = pickClosestToTarget(mbPool.length ? mbPool : bySub("motherboard"), budget * weights.motherboard);

  // 3. Pick compatible RAM
  const ramPool = bySub("ram").filter((r) => isCandidateCompatible("ram", r, build));
  build.ram = pickClosestToTarget(ramPool.length ? ramPool : bySub("ram"), budget * weights.ram);

  // 4. Pick GPU, SSD, Case, Cooling
  build.gpu = pickClosestToTarget(bySub("gpu"), budget * weights.gpu);
  build.ssd = pickClosestToTarget(bySub("ssd"), budget * weights.ssd);
  build.case = pickClosestToTarget(bySub("case"), budget * weights.case);
  build.cooling = pickClosestToTarget(bySub("cooling"), budget * weights.cooling);

  // 5. Pick PSU sufficient for the build
  const psuPool = bySub("psu").filter((p) => isCandidateCompatible("psu", p, build));
  build.psu = pickClosestToTarget(psuPool.length ? psuPool : bySub("psu"), budget * weights.psu);

  return build;
}
