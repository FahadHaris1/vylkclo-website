/**
 * VYLKCLO Product Catalog
 *
 * How to manage products:
 * - Add a product: Copy an existing object, give it a unique id, slug, and sku, and save.
 * - Edit a product: Update name, originalPrice, discountedPrice, sizes, colors, images, etc.
 * - Delete a product: Remove its object from this array.
 * - Discount percentage is calculated automatically from originalPrice and discountedPrice.
 * - Place product images inside `images/` and reference them as `images/filename.webp`.
 */

const products = [
    
  {
    id: 1,
    name: "Unisex Oversized Classic T-Shirt",
    slug: "unisex-oversized-tee-01",
    sku: "VYLK-OVR-001",
    category: "Oversized T-Shirts",
    sizeChartId: "oversized-tshirt",
    originalPrice: 899,
    discountedPrice: 699,

    images: [
      "images/oversized-fv-01.png",
      "images/oversized-bv-01.png",
    ],

    imageAlts: [
      "VYLKCLO navy blue oversized T-shirt front view",
      "VYLKCLO navy blue oversized T-shirt back view",
    ],

    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: ["Navy Blue"],

    description: `
  Meet your new everyday streetwear essential from VYLKCLO.
  Designed for those who appreciate comfort and effortless style,
  this oversized T-shirt brings together premium cotton fabric
  and a relaxed silhouette.

  FABRIC & QUALITY
  Made from 100% cotton with a 180 GSM fabric weight, this T-shirt
  offers a substantial feel and a structured drape while keeping
  you comfortable throughout the day.

  OVERSIZED FIT
  Designed with a relaxed unisex oversized silhouette, extra body
  length and dropped sleeves for that effortless streetwear look.
  Enjoy a laid-back fit that works well for everyday styling.

  PRODUCT DETAILS
  • Fabric: 100% Cotton
  • Fabric Weight: 180 GSM
  • Fit: Unisex Oversized Fit
  • Sleeve Style: Dropped Sleeves
  • Colour: Navy Blue
  • Available Sizes: XS, S, M, L, XL, XXL

  CARE INSTRUCTIONS
  • Turn inside out before washing.
  • Wash in cold water.
  • Use a gentle wash cycle where possible.
  • Tumble dry on low heat.
  • Turn inside out before ironing.
  • Avoid ironing directly over the printed design.

  SIZE & FIT
  This T-shirt has a relaxed oversized fit.
  Please check the size chart and garment measurements
  before selecting your size.
  `,

    seoTitle: "180 GSM Unisex Oversized T-Shirt Navy Blue | VYLKCLO",

    seoDescription:
      "Discover the VYLKCLO Unisex Oversized Classic T-Shirt in Navy Blue. Made from 100% cotton 180 GSM fabric with a relaxed oversized fit and dropped sleeves. Available in XS to XXL.",

    inStock: true,
    featured: true,
  },
  
  {
    id: 2,
    name: "Trilayer Comfort Sweatpants",
    slug: "trilayer-comfort-sweatpants",
    sku: "VYLK-SWP-002",
    category: "Sweatpants",
    sizeChartId: "trilayer-sweatpants",

    originalPrice: 1199,
    discountedPrice: 899,

    // Default images
    images: [
      "images/sweatpants-offwhite-fv-01.png",
      "images/sweatpants-offwhite-bv-01.png",
    ],

    imageAlts: [
      "VYLKCLO Sweat Pants Front view",
      "VYLKCLO Sweat Pants Back view",
    ],

    sizes: ["S", "M", "L", "XL", "XXL"],

    colors: ["Off White","Black"],

    // Separate images for each colour
    colorImages: {
      "Off White": [
        "images/sweatpants-offwhite-fv-01.png",
        "images/sweatpants-offwhite-bv-01.png",
      ],

      
      "Black": [
        "images/sweatpants-black-fv-01.png",
        "images/sweatpants-black-bv-01.png",
      ],
    },

    
    description: `
      Meet the Trilayer Comfort Sweatpants by VYLKCLO.
      Designed for a relaxed feel and effortless everyday
      styling, these sweatpants bring comfort and streetwear
      together.

      THE FIT
      Featuring a loose-fit silhouette for a relaxed,
      laid-back look. The comfortable design makes them
      suitable for casual outings, workouts and lounging.

      FABRIC & DESIGN DETAILS
      • Fabric: 260 GSM Terry
      • Composition: 90% Cotton, 10% Polyester
      • Inner: Looped Inner for a Cozy Feel
      • Fit: Loose Fit
      • Pockets: Two Front Pockets
      • Category: Unisex Streetwear

      STYLE IT YOUR WAY
      Pair these sweatpants with oversized T-shirts,
      hoodies or your favourite streetwear essentials
      for a clean, effortless outfit.

      CARE INSTRUCTIONS
      • Machine wash cold.
      • Tumble dry on low.
      • Follow the garment care label.

      SIZE & FIT
      For the best fit, check the available size chart
      and garment measurements before ordering.
    `,

    seoTitle: "Trilayer Comfort Sweatpants | VYLKCLO",

    seoDescription:
      "Discover VYLKCLO Trilayer Comfort Sweatpants. Made from 260 GSM terry fabric with 90% cotton and 10% polyester, featuring a relaxed loose fit and two front pockets.",

    inStock: true,
    featured: true,
  },
  
  {
    id: 3,
    name: "Unisex Oversized Classic T-Shirt",
    slug: "unisex-oversized-tee-02",
    sku: "VYLK-OVR-002",
    category: "Oversized T-Shirts",
    sizeChartId: "oversized-tshirt",

    originalPrice: 999,
    discountedPrice: 799,

    // Default images - Navy Blue
    images: [
      "images/oversized-black-fv-02.png",
      "images/oversized-black-bv-02.png",
    ],

    imageAlts: [
      "VYLKCLO black oversized T-shirt front view",
      "VYLKCLO black oversized T-shirt back view",
    ],

    sizes: ["XS", "S", "M", "L", "XL", "XXL"],

    colors: ["Black", "Light Pink", "Lavender", "Navy Blue"],

    // Separate images for each colour
    colorImages: {
      "Navy Blue": [
        "images/oversized-navyblue-fv-02.png",
        "images/oversized-navyblue-bv-02.png",
      ],

      "Light Pink": [
        "images/oversized-lightpink-fv-02.png",
        "images/oversized-lightpink-bv-02.png",
      ],

      "Lavender": [
        "images/oversized-lavender-fv-02.png",
        "images/oversized-lavender-bv-02.png",
      ],

      "Black": [
        "images/oversized-black-fv-02.png",
        "images/oversized-black-bv-02.png",
      ],
    },

    description: `
      Meet your new everyday streetwear essential from VYLKCLO.
      Designed for those who appreciate comfort and effortless style,
      this oversized T-shirt brings together premium cotton fabric
      and a relaxed silhouette.

      FABRIC & QUALITY
      Made from 100% cotton with a 180 GSM fabric weight, this T-shirt
      offers a substantial feel and a structured drape while keeping
      you comfortable throughout the day.

      OVERSIZED FIT
      Designed with a relaxed unisex oversized silhouette, extra body
      length and dropped sleeves for that effortless streetwear look.
      Enjoy a laid-back fit that works well for everyday styling.

      PRODUCT DETAILS
      • Fabric: 100% Cotton
      • Fabric Weight: 180 GSM
      • Fit: Unisex Oversized Fit
      • Sleeve Style: Dropped Sleeves
      • Available Colours: Black, Light Pink, Lavender, Navy Blue
      • Available Sizes: XS, S, M, L, XL, XXL

      CARE INSTRUCTIONS
      • Turn inside out before washing.
      • Wash in cold water.
      • Use a gentle wash cycle where possible.
      • Tumble dry on low heat.
      • Turn inside out before ironing.
      • Avoid ironing directly over the printed design.

      SIZE & FIT
      This T-shirt has a relaxed oversized fit.
      Please check the size chart and garment measurements
      before selecting your size.
    `,

    seoTitle: "180 GSM Unisex Oversized T-Shirt | VYLKCLO",

    seoDescription:
      "Discover VYLKCLO Unisex Oversized Classic T-Shirts in Black, Light Pink, Lavender and Navy Blue. Made from 100% cotton 180 GSM fabric with a relaxed oversized fit and dropped sleeves. Available in XS to XXL.",

    inStock: true,
    featured: true,
  },


  
];

const categories = [
  {
    name: "Oversized T-Shirts",
    slug: "oversized-t-shirts",
    page: "oversized-tshirts.html",
    description:
      "Dropped-shoulder silhouettes and boxy cuts built for modern Indian streetwear.",
  },
  {
    name: "T-Shirts",
    slug: "t-shirts",
    page: "tshirts.html",
    description:
      "Core monochrome and graphic streetwear T-shirts with clean proportions.",
  },
  {
    name: "Hoodies",
    slug: "hoodies",
    page: "hoodies.html",
    description:
      "Structured heavyweight fleece hoodies engineered for layering and contrast.",
  },
];
