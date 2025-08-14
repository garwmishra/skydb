import { skydb } from "../lib/skydb.js"

async function initializeSkyDB() {
  console.log("Initializing SkyDB...")

  try {
    // Initialize default admin user
    await skydb.initializeDefaultAdmin()

    // Create default plans
    const plans = [
      {
        name: "free",
        price: 0,
        features: ["1 GB Storage", "10,000 API Requests/month", "Basic Support"],
        limits: {
          requests: 10000,
          storage: 1,
          databases: 3,
        },
        isActive: true,
      },
      {
        name: "pro",
        price: 29,
        features: ["10 GB Storage", "100,000 API Requests/month", "Priority Support", "Advanced Analytics"],
        limits: {
          requests: 100000,
          storage: 10,
          databases: 10,
        },
        isActive: true,
      },
      {
        name: "enterprise",
        price: 99,
        features: [
          "100 GB Storage",
          "1,000,000 API Requests/month",
          "24/7 Support",
          "Advanced Analytics",
          "Custom Integrations",
        ],
        limits: {
          requests: 1000000,
          storage: 100,
          databases: 50,
        },
        isActive: true,
      },
    ]

    for (const planData of plans) {
      try {
        await skydb.createPlan(planData)
        console.log(`Created plan: ${planData.name}`)
      } catch (error) {
        console.log(`Plan ${planData.name} already exists`)
      }
    }

    console.log("SkyDB initialization completed successfully!")
  } catch (error) {
    console.error("Failed to initialize SkyDB:", error)
  }
}

initializeSkyDB()
