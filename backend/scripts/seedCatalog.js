const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const connectDB = require("../config/db");
const Product = require("../models/Product");
const Workshop = require("../models/Workshop");

async function seedCatalog() {
  await connectDB();
  const products = [
    { name: "Speckled everyday mug", maker: "Maya Ceramics", description: "A softly rounded, wheel-thrown mug finished with a warm speckled glaze. Each one is shaped and glazed by hand in Maya’s small studio.", craft: "Pottery", price: 1250, status: "available", quantity: 8, materials: ["Stoneware clay", "Food-safe glaze"], dimensions: "Approx. 9 × 8 cm" },
    { name: "Meadow crochet tote", maker: "The Wool Room", description: "A sturdy everyday tote crocheted slowly from soft natural yarn, roomy enough for market mornings and everything you carry along.", craft: "Crochet & knitting", price: 2400, status: "available", quantity: 5, materials: ["Cotton yarn"], dimensions: "35 × 38 cm" },
    { name: "Hills in the morning", maker: "Aarav Art Studio", description: "An original landscape inspired by quiet early mornings in the hills, painted in layered natural colours.", craft: "Paintings", price: 4800, status: "out_of_stock", quantity: 0, materials: ["Acrylic", "Cotton canvas"], dimensions: "30 × 40 cm" },
    { name: "Handwoven cushion", maker: "Loom & Line", description: "A small-batch cushion cover woven on a traditional loom with a relaxed, tactile finish.", craft: "Carpets & textiles", price: 1850, status: "unavailable", quantity: 0, materials: ["Cotton", "Linen"], dimensions: "40 × 40 cm" },
  ];
  const baseDate = new Date();
  const workshops = [
    { title: "Pottery from the ground up", maker: "Maya Ceramics", category: "Pottery", description: "Get to know clay, centre your first piece, and take home a handmade cup of your own.", date: new Date(baseDate.getTime() + 7 * 86400000), duration: "2 hours", level: "Beginner friendly", price: 1800, seats: 8 },
    { title: "Crochet your first tote", maker: "The Wool Room", category: "Crochet", description: "Learn the foundational stitches and start a useful little bag with patient guidance.", date: new Date(baseDate.getTime() + 12 * 86400000), duration: "3 hours", level: "All levels", price: 2200, seats: 6 },
    { title: "A morning of landscape painting", maker: "Aarav Art Studio", category: "Painting", description: "Explore colour, composition, and a relaxed way to paint the landscape around you.", date: new Date(baseDate.getTime() + 18 * 86400000), duration: "2.5 hours", level: "Beginner friendly", price: 2000, seats: 10 },
  ];
  for (const product of products) await Product.updateOne({ name: product.name }, { $setOnInsert: product }, { upsert: true });
  for (const workshop of workshops) await Workshop.updateOne({ title: workshop.title }, { $setOnInsert: workshop }, { upsert: true });
  console.log("Starter product and workshop catalog is ready.");
  process.exit(0);
}

seedCatalog().catch((error) => { console.error(error); process.exit(1); });
