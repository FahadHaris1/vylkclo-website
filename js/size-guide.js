/**
 * VYLKCLO Product-Specific Size Charts & Local Fit Recommendation Engine
 */
(function (root) {
  "use strict";

  const SIZE_CHARTS = {
    "oversized-tshirt": {
      id: "oversized-tshirt",
      title: "Oversized Standard T-Shirt",
      fitType: "top",
      optionalMeasurement: "chest",
      unit: "in",
      columns: [
        { key: "size", label: "Size" },
        { key: "chest", label: "Chest (in)" },
        { key: "length", label: "Length (in)" },
      ],
      rows: [
        { size: "XS", chest: 40, length: 27 },
        { size: "S", chest: 42, length: 28 },
        { size: "M", chest: 44, length: 29 },
        { size: "L", chest: 46, length: 30 },
        { size: "XL", chest: 48, length: 31 },
        { size: "2XL", chest: 50, length: 32 },
      ],
    },
    "trilayer-hoodie": {
      id: "trilayer-hoodie",
      title: "Trilayer Comfort Oversized Hoodie",
      fitType: "top",
      optionalMeasurement: "chest",
      unit: "in",
      columns: [
        { key: "size", label: "Size" },
        { key: "chest", label: "Chest (in)" },
        { key: "length", label: "Length (in)" },
      ],
      rows: [
        { size: "S", chest: 40, length: 27 },
        { size: "M", chest: 42, length: 28 },
        { size: "L", chest: 44, length: 29 },
        { size: "XL", chest: 46, length: 30 },
        { size: "2XL", chest: 48, length: 31 },
        { size: "3XL", chest: 50, length: 32 },
      ],
    },
    "trilayer-sweatpants": {
      id: "trilayer-sweatpants",
      title: "Trilayer Comfort Sweatpants",
      fitType: "bottom",
      optionalMeasurement: "waist",
      unit: "in",
      columns: [
        { key: "size", label: "Size" },
        { key: "waist", label: "Waist (in)" },
        { key: "hip", label: "Hip (in)" },
        { key: "outseam", label: "Outseam Length (in)" },
        { key: "inseam", label: "Inseam (in)" },
      ],
      rows: [
        { size: "S", waist: 30, hip: 36, outseam: 39, inseam: 27 },
        { size: "M", waist: 32, hip: 38, outseam: 40, inseam: 27 },
        { size: "L", waist: 34, hip: 40, outseam: 41, inseam: 27 },
        { size: "XL", waist: 36, hip: 42, outseam: 42, inseam: 27 },
        { size: "2XL", waist: 38, hip: 44, outseam: 43, inseam: 27 },
      ],
    },
  };

  const SIZE_ALIASES = {
    "2XL": ["2XL", "XXL"],
    XXL: ["XXL", "2XL"],
    "3XL": ["3XL", "XXXL"],
    XXXL: ["XXXL", "3XL"],
  };

  function matchProductSize(chartSize, availableSizes) {
    if (!Array.isArray(availableSizes) || availableSizes.length === 0) {
      return null;
    }
    const upper = String(chartSize).toUpperCase();
    const candidates = SIZE_ALIASES[upper] || [upper];
    for (const candidate of candidates) {
      const found = availableSizes.find(
        (s) => String(s).toUpperCase() === candidate
      );
      if (found) return found;
    }
    return null;
  }

  function getSizeChartForProduct(product) {
    if (!product) return null;

    if (product.sizeChartId && SIZE_CHARTS[product.sizeChartId]) {
      return SIZE_CHARTS[product.sizeChartId];
    }

    const slug = String(product.slug || "").toLowerCase();
    const name = String(product.name || "").toLowerCase();
    const category = String(product.category || "").toLowerCase();

    if (
      slug === "trilayer-comfort-sweatpants" ||
      name.includes("trilayer comfort sweatpants") ||
      category === "sweatpants"
    ) {
      return SIZE_CHARTS["trilayer-sweatpants"];
    }

    if (
      slug.includes("trilayer-comfort-oversized-hoodie") ||
      name.includes("trilayer comfort oversized hoodie") ||
      (category === "hoodies" && name.includes("trilayer"))
    ) {
      return SIZE_CHARTS["trilayer-hoodie"];
    }

    if (
      category === "oversized t-shirts" ||
      name.includes("oversized classic t-shirt") ||
      name.includes("oversized standard t-shirt")
    ) {
      return SIZE_CHARTS["oversized-tshirt"];
    }

    return null;
  }

  // --- Unit Conversions ---
  function cmToFtIn(cm) {
    const totalInches = Math.round(cm / 2.54);
    const ft = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    return { ft, inches };
  }

  function ftInToCm(ft, inches) {
    return Math.round((ft * 12 + inches) * 2.54);
  }

  function kgToLbs(kg) {
    return Math.round(kg * 2.2046226218);
  }

  function lbsToKg(lbs) {
    return Math.round(lbs / 2.2046226218);
  }

  function inToCm(inches) {
    return Math.round(inches * 2.54 * 10) / 10;
  }

  function cmToIn(cm) {
    return Math.round((cm / 2.54) * 10) / 10;
  }

  // --- Input Validation ---
  function validateHeightCm(raw) {
    if (raw === "" || raw === null || raw === undefined) {
      return { valid: false, error: "Please enter your height in cm." };
    }
    const cm = Number(raw);
    if (!Number.isFinite(cm) || cm < 120 || cm > 230) {
      return {
        valid: false,
        error: "Please enter a height between 120 cm and 230 cm.",
      };
    }
    return { valid: true, cm };
  }

  function validateHeightFtIn(rawFt, rawIn) {
    if (
      rawFt === "" ||
      rawFt === null ||
      rawFt === undefined ||
      rawIn === "" ||
      rawIn === null ||
      rawIn === undefined
    ) {
      return {
        valid: false,
        error: "Please enter both feet and inches for your height.",
      };
    }
    const ft = Number(rawFt);
    const inches = Number(rawIn);
    if (
      !Number.isFinite(ft) ||
      !Number.isFinite(inches) ||
      !Number.isInteger(ft) ||
      ft < 4 ||
      ft > 7 ||
      inches < 0 ||
      inches > 11
    ) {
      return {
        valid: false,
        error: "Enter feet between 4 and 7, and inches between 0 and 11.",
      };
    }
    const cm = ftInToCm(ft, inches);
    if (cm < 120 || cm > 230) {
      return {
        valid: false,
        error: "Height must be between 4 ft 0 in and 7 ft 6 in.",
      };
    }
    return { valid: true, ft, inches, cm };
  }

  function validateWeightKg(raw) {
    if (raw === "" || raw === null || raw === undefined) {
      return { valid: false, error: "Please enter your weight in kg." };
    }
    const kg = Number(raw);
    if (!Number.isFinite(kg) || kg < 30 || kg > 200) {
      return {
        valid: false,
        error: "Please enter a weight between 30 kg and 200 kg.",
      };
    }
    return { valid: true, kg };
  }

  function validateWeightLbs(raw) {
    if (raw === "" || raw === null || raw === undefined) {
      return { valid: false, error: "Please enter your weight in lbs." };
    }
    const lbs = Number(raw);
    if (!Number.isFinite(lbs) || lbs < 66 || lbs > 440) {
      return {
        valid: false,
        error: "Please enter a weight between 66 lbs and 440 lbs.",
      };
    }
    return { valid: true, lbs, kg: lbsToKg(lbs) };
  }

  function validateOptionalMeasurement(raw, unit, type) {
    if (raw === "" || raw === null || raw === undefined) {
      return { provided: false, valid: true, inches: null };
    }
    const val = Number(raw);
    if (!Number.isFinite(val)) {
      return {
        provided: true,
        valid: false,
        error: `Please enter a valid ${type} measurement.`,
      };
    }
    const inches = unit === "cm" ? cmToIn(val) : val;
    const limits =
      type === "waist"
        ? { minIn: 24, maxIn: 48, minCm: 61, maxCm: 122 }
        : { minIn: 28, maxIn: 56, minCm: 71, maxCm: 142 };

    if (inches < limits.minIn || inches > limits.maxIn) {
      const rangeText =
        unit === "cm"
          ? `${limits.minCm} cm and ${limits.maxCm} cm`
          : `${limits.minIn} in and ${limits.maxIn} in`;
      return {
        provided: true,
        valid: false,
        error: `Please enter a ${type} measurement between ${rangeText}.`,
      };
    }
    return { provided: true, valid: true, inches };
  }

  // --- Recommendation Engine ---
  const BODY_TYPE_CONFIG = {
    slim: { label: "Slim", chestOffset: -1.0, waistOffset: -1.0, ease: 4.5 },
    regular: { label: "Regular", chestOffset: 0, waistOffset: 0, ease: 5.0 },
    broad: { label: "Broad", chestOffset: 1.5, waistOffset: 1.2, ease: 5.5 },
  };

  function recommendSize(product, input) {
    const chart = getSizeChartForProduct(product);
    if (!chart) {
      return {
        ok: false,
        reason:
          "A confirmed size chart is not available for this product yet. Please check the product details or contact us for sizing assistance.",
      };
    }

    const availableRows = chart.rows
      .map((row) => ({
        row,
        productSize: matchProductSize(row.size, product.sizes),
      }))
      .filter((entry) => entry.productSize !== null);

    if (availableRows.length === 0) {
      return {
        ok: false,
        reason:
          "No matching sizes are currently listed for this product. Please review the size chart manually.",
      };
    }

    const heightCm = Number(input?.heightCm);
    const weightKg = Number(input?.weightKg);
    const bodyTypeKey = String(input?.bodyType || "").toLowerCase();
    const bodyConfig = BODY_TYPE_CONFIG[bodyTypeKey];

    if (
      !Number.isFinite(heightCm) ||
      !Number.isFinite(weightKg) ||
      !bodyConfig
    ) {
      return {
        ok: false,
        reason:
          "Please enter your height, weight, and body type to calculate a recommendation, or use the size chart manually.",
      };
    }

    const optionalIn =
      input?.optionalInches !== null &&
      input?.optionalInches !== undefined &&
      Number.isFinite(Number(input.optionalInches))
        ? Number(input.optionalInches)
        : null;

    if (chart.fitType === "top") {
      // Estimate body chest in inches from weight, height, and body type,
      // then add oversized streetwear ease to compare with garment chest.
      const estimatedBodyChest =
        26.5 +
        0.165 * weightKg +
        0.015 * (heightCm - 170) +
        bodyConfig.chestOffset;

      const bodyChest = optionalIn !== null ? optionalIn : estimatedBodyChest;
      const targetGarmentChest = bodyChest + bodyConfig.ease;
      const targetLength = 27 + (heightCm - 160) * 0.14;

      let best = availableRows[0];
      let bestScore = Infinity;

      for (const entry of availableRows) {
        const chestDiff = Math.abs(entry.row.chest - targetGarmentChest);
        const lengthDiff = Math.abs(entry.row.length - targetLength);
        const score = chestDiff * 0.72 + lengthDiff * 0.28;
        if (score < bestScore) {
          bestScore = score;
          best = entry;
        }
      }

      const basisParts = [
        `${Math.round(heightCm)} cm height`,
        `${Math.round(weightKg)} kg weight`,
        `${bodyConfig.label.toLowerCase()} build`,
      ];
      if (optionalIn !== null) {
        basisParts.push(`${Math.round(optionalIn * 10) / 10} in chest`);
      }

      return {
        ok: true,
        recommendedSize: best.productSize,
        chartSize: best.row.size,
        chartTitle: chart.title,
        explanation:
          optionalIn !== null
            ? `Recommended ${best.productSize} (${best.row.chest}" garment chest, ${best.row.length}" length) using your ${basisParts.join(", ")} for an oversized drape.`
            : `Recommended ${best.productSize} (${best.row.chest}" garment chest, ${best.row.length}" length) based on your ${basisParts.join(", ")}.`,
        disclaimer:
          "Height, weight, and body type provide an estimate. Feel free to adjust your size or inspect the size chart.",
      };
    }

    // Sweatpants (bottom)
    const estimatedBodyWaist =
      20.5 +
      0.185 * weightKg -
      0.03 * (heightCm - 170) +
      bodyConfig.waistOffset;

    const targetWaist = optionalIn !== null ? optionalIn : estimatedBodyWaist;
    const targetOutseam = 39 + (heightCm - 165) * 0.16;

    let best = availableRows[0];
    let bestScore = Infinity;

    for (const entry of availableRows) {
      const waistDiff = Math.abs(entry.row.waist - targetWaist);
      const outseamDiff = Math.abs(entry.row.outseam - targetOutseam);
      const score = waistDiff * 0.75 + outseamDiff * 0.25;
      if (score < bestScore) {
        bestScore = score;
        best = entry;
      }
    }

    const basisParts = [
      `${Math.round(heightCm)} cm height`,
      `${Math.round(weightKg)} kg weight`,
      `${bodyConfig.label.toLowerCase()} build`,
    ];
    if (optionalIn !== null) {
      basisParts.push(`${Math.round(optionalIn * 10) / 10} in waist`);
    }

    return {
      ok: true,
      recommendedSize: best.productSize,
      chartSize: best.row.size,
      chartTitle: chart.title,
      explanation:
        optionalIn !== null
          ? `Recommended ${best.productSize} (${best.row.waist}" waist, ${best.row.outseam}" outseam) using your ${basisParts.join(", ")} for a relaxed fit.`
          : `Recommended ${best.productSize} (${best.row.waist}" waist, ${best.row.outseam}" outseam) based on your ${basisParts.join(", ")}.`,
      disclaimer:
        "Height, weight, and body type provide an estimate. Feel free to adjust your size or inspect the size chart.",
    };
  }

  const api = {
    SIZE_CHARTS,
    getSizeChartForProduct,
    matchProductSize,
    cmToFtIn,
    ftInToCm,
    kgToLbs,
    lbsToKg,
    inToCm,
    cmToIn,
    validateHeightCm,
    validateHeightFtIn,
    validateWeightKg,
    validateWeightLbs,
    validateOptionalMeasurement,
    recommendSize,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.VylkSizeGuide = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
