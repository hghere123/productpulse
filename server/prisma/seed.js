import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { PrismaClient, Role, DishStatus, OrderStatus } from "@prisma/client";
import { estimateNutrition } from "../src/services/nutritionService.js";

const prisma = new PrismaClient();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function ensureSvg(filePath, title, subtitle, colors) {
  if (fs.existsSync(filePath)) {
    return;
  }

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="640" height="420" viewBox="0 0 640 420" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="640" height="420" rx="32" fill="${colors[0]}"/>
  <circle cx="520" cy="110" r="90" fill="${colors[1]}" fill-opacity="0.22"/>
  <circle cx="120" cy="340" r="110" fill="${colors[1]}" fill-opacity="0.15"/>
  <rect x="52" y="54" width="536" height="312" rx="28" fill="white" fill-opacity="0.14" stroke="white" stroke-opacity="0.18"/>
  <text x="64" y="190" fill="white" font-size="42" font-family="Arial, Helvetica, sans-serif" font-weight="700">${title}</text>
  <text x="64" y="235" fill="white" font-size="22" font-family="Arial, Helvetica, sans-serif" opacity="0.9">${subtitle}</text>
</svg>`;

  fs.writeFileSync(filePath, svg, "utf8");
}

async function main() {
  const uploadsDir = path.resolve(__dirname, "../uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });

  ensureSvg(path.join(uploadsDir, "placeholder-meal.svg"), "Society HomeChef", "Freshly cooked for your society", ["#1f5f4a", "#ffd27f"]);
  ensureSvg(path.join(uploadsDir, "dish-paneer.svg"), "Paneer Power Bowl", "High-protein vegetarian lunch", ["#226f54", "#ffcc80"]);
  ensureSvg(path.join(uploadsDir, "dish-paratha.svg"), "Aloo Paratha", "Comfort breakfast special", ["#8d5fd3", "#ffd166"]);
  ensureSvg(path.join(uploadsDir, "dish-salad.svg"), "Sprout Salad Box", "Fresh and light dinner", ["#2a9d8f", "#f4a261"]);
  ensureSvg(path.join(uploadsDir, "dish-chicken.svg"), "Grilled Chicken Rice", "Protein-focused meal prep", ["#bc4749", "#f2e8cf"]);
  ensureSvg(path.join(uploadsDir, "dish-biryani.svg"), "Chicken Biryani", "Weekend special handi", ["#c1121f", "#ffb703"]);
  ensureSvg(path.join(uploadsDir, "dish-soup.svg"), "Veg Soup Combo", "Light evening comfort", ["#457b9d", "#f1faee"]);

  await prisma.order.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.user.deleteMany();
  await prisma.society.deleteMany();

  const palmHeights = await prisma.society.create({ data: { name: "Palm Heights" } });
  const lakeView = await prisma.society.create({ data: { name: "Lake View Residency" } });
  const passwordHash = await bcrypt.hash("password123", 10);

  const chef1 = await prisma.user.create({
    data: {
      name: "Asha Kapoor",
      email: "chef1@societyhomechef.demo",
      passwordHash,
      role: Role.CHEF,
      societyId: palmHeights.id,
      lat: 12.9351,
      lng: 77.6245,
      isAvailable: false
    }
  });

  const chef2 = await prisma.user.create({
    data: {
      name: "Rohit Menon",
      email: "chef2@societyhomechef.demo",
      passwordHash,
      role: Role.CHEF,
      societyId: lakeView.id,
      lat: 12.9102,
      lng: 77.6453,
      isAvailable: false
    }
  });

  const resident1 = await prisma.user.create({
    data: {
      name: "Neha Sharma",
      email: "resident1@societyhomechef.demo",
      passwordHash,
      role: Role.RESIDENT,
      societyId: palmHeights.id,
      lat: 12.9359,
      lng: 77.6254,
      isAvailable: false
    }
  });

  const resident2 = await prisma.user.create({
    data: {
      name: "Arjun Das",
      email: "resident2@societyhomechef.demo",
      passwordHash,
      role: Role.RESIDENT,
      societyId: lakeView.id,
      lat: 12.9111,
      lng: 77.6446,
      isAvailable: false
    }
  });

  const rider1 = await prisma.user.create({
    data: {
      name: "Sanjay Rider",
      email: "rider1@societyhomechef.demo",
      passwordHash,
      role: Role.RIDER,
      societyId: palmHeights.id,
      lat: 12.9344,
      lng: 77.6235,
      isAvailable: true
    }
  });

  await prisma.user.create({
    data: {
      name: "Mira Rider",
      email: "rider2@societyhomechef.demo",
      passwordHash,
      role: Role.RIDER,
      societyId: palmHeights.id,
      lat: 12.948,
      lng: 77.646,
      isAvailable: false
    }
  });

  const rider3 = await prisma.user.create({
    data: {
      name: "Kabir Rider",
      email: "rider3@societyhomechef.demo",
      passwordHash,
      role: Role.RIDER,
      societyId: lakeView.id,
      lat: 12.9109,
      lng: 77.646,
      isAvailable: true
    }
  });

  const dishes = [
    {
      chefId: chef1.id,
      societyId: chef1.societyId,
      name: "Paneer Power Bowl",
      price: 220,
      quantity: 4,
      isVeg: true,
      imageUrl: "/uploads/dish-paneer.svg"
    },
    {
      chefId: chef1.id,
      societyId: chef1.societyId,
      name: "Aloo Paratha with Curd",
      price: 140,
      quantity: 6,
      isVeg: true,
      imageUrl: "/uploads/dish-paratha.svg"
    },
    {
      chefId: chef1.id,
      societyId: chef1.societyId,
      name: "Sprout Salad Box",
      price: 160,
      quantity: 3,
      isVeg: true,
      imageUrl: "/uploads/dish-salad.svg"
    },
    {
      chefId: chef2.id,
      societyId: chef2.societyId,
      name: "Grilled Chicken Rice Bowl",
      price: 260,
      quantity: 5,
      isVeg: false,
      imageUrl: "/uploads/dish-chicken.svg"
    },
    {
      chefId: chef2.id,
      societyId: chef2.societyId,
      name: "Chicken Biryani Handi",
      price: 280,
      quantity: 2,
      isVeg: false,
      imageUrl: "/uploads/dish-biryani.svg"
    },
    {
      chefId: chef2.id,
      societyId: chef2.societyId,
      name: "Veg Soup Combo",
      price: 150,
      quantity: 4,
      isVeg: true,
      imageUrl: "/uploads/dish-soup.svg"
    }
  ];

  const createdDishes = [];

  for (const dish of dishes) {
    const nutrition = estimateNutrition({
      dishName: dish.name,
      isVeg: dish.isVeg
    });

    createdDishes.push(
      await prisma.dish.create({
        data: {
          ...dish,
          tags: nutrition.tags,
          estimatedCalories: nutrition.estimatedCalories,
          healthScore: nutrition.healthScore,
          status: DishStatus.ACTIVE
        }
      })
    );
  }

  await prisma.order.create({
    data: {
      dishId: createdDishes[3].id,
      chefId: chef2.id,
      residentId: resident2.id,
      riderId: rider3.id,
      societyId: chef2.societyId,
      quantity: 1,
      totalPrice: createdDishes[3].price,
      status: OrderStatus.ACCEPTED
    }
  });

  await prisma.order.create({
    data: {
      dishId: createdDishes[0].id,
      chefId: chef1.id,
      residentId: resident1.id,
      riderId: rider1.id,
      societyId: chef1.societyId,
      quantity: 1,
      totalPrice: createdDishes[0].price,
      status: OrderStatus.DELIVERED,
      pickedUpAt: new Date(Date.now() - 1000 * 60 * 40),
      deliveredAt: new Date(Date.now() - 1000 * 60 * 10)
    }
  });

  console.log("Seeded Society HomeChef demo data");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
