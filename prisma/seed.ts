import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.booking.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.saleItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.lead.deleteMany();

  const leads = await Promise.all([
    prisma.lead.create({
      data: {
        firstName: "Thabo",
        lastName: "Mokoena",
        email: "thabo@techsolutions.co.za",
        phone: "082 345 6789",
        company: "Tech Solutions SA",
        source: "website",
        status: "qualified",
        interest: "Team Training",
        notes: "Interested in leadership training for 15 staff members",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.lead.create({
      data: {
        firstName: "Nomsa",
        lastName: "Dlamini",
        email: "nomsa@retailgroup.co.za",
        phone: "083 456 7890",
        company: "Retail Group Holdings",
        source: "referral",
        status: "proposal",
        interest: "Business Coaching",
        notes: "CEO looking for executive coaching programme",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.lead.create({
      data: {
        firstName: "Pieter",
        lastName: "van der Berg",
        email: "pieter@manufacturing.co.za",
        phone: "084 567 8901",
        company: "Cape Manufacturing",
        source: "linkedin",
        status: "new",
        interest: "Learnerships",
        notes: "Needs SETA-accredited learnership programme",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.lead.create({
      data: {
        firstName: "Lerato",
        lastName: "Nkosi",
        email: "lerato@startup.co.za",
        phone: "085 678 9012",
        company: "Startup Hub JHB",
        source: "website",
        status: "contacted",
        interest: "Business Coaching",
        notes: "Entrepreneur seeking one-on-one coaching",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.lead.create({
      data: {
        firstName: "David",
        lastName: "Williams",
        email: "david@financecorp.co.za",
        phone: "086 789 0123",
        company: "Finance Corp",
        source: "event",
        status: "lost",
        interest: "Team Training",
        notes: "Budget constraints - follow up Q3",
        assignedTo: "Zoh Mashabane",
      },
    }),
  ]);

  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        firstName: "Sipho",
        lastName: "Khumalo",
        email: "sipho@miningcorp.co.za",
        phone: "071 234 5678",
        company: "Mining Corp SA",
        type: "corporate",
        industry: "Mining",
        address: "12 Mining Road",
        city: "Johannesburg",
        province: "Gauteng",
        status: "active",
        notes: "Long-term client - annual training contract",
      },
    }),
    prisma.customer.create({
      data: {
        firstName: "Amanda",
        lastName: "Pretorius",
        email: "amanda@healthcare.co.za",
        phone: "072 345 6789",
        company: "Healthcare Solutions",
        type: "corporate",
        industry: "Healthcare",
        address: "45 Medical Drive",
        city: "Pretoria",
        province: "Gauteng",
        status: "active",
        notes: "Admin team training completed Q1",
      },
    }),
    prisma.customer.create({
      data: {
        firstName: "James",
        lastName: "Mthembu",
        email: "james.mthembu@gmail.com",
        phone: "073 456 7890",
        type: "individual",
        industry: "Entrepreneurship",
        city: "Durban",
        province: "KwaZulu-Natal",
        status: "active",
        notes: "Individual business coaching client",
        leadId: leads[0].id,
      },
    }),
    prisma.customer.create({
      data: {
        firstName: "Fatima",
        lastName: "Patel",
        email: "fatima@logistics.co.za",
        phone: "074 567 8901",
        company: "Patel Logistics",
        type: "corporate",
        industry: "Logistics",
        address: "78 Harbour Road",
        city: "Cape Town",
        province: "Western Cape",
        status: "active",
      },
    }),
  ]);

  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: "Executive Business Coaching (6 months)",
        sku: "COACH-EXEC-6M",
        description: "One-on-one executive coaching programme over 6 months",
        category: "coaching",
        unitPrice: 45000,
        quantity: 999,
        reorderLevel: 0,
        unit: "programme",
      },
    }),
    prisma.product.create({
      data: {
        name: "Team Leadership Training (2 days)",
        sku: "TRAIN-LEAD-2D",
        description: "Intensive 2-day leadership training for teams up to 20 people",
        category: "training",
        unitPrice: 28000,
        quantity: 999,
        reorderLevel: 0,
        unit: "session",
      },
    }),
    prisma.product.create({
      data: {
        name: "Business Administration Learnership",
        sku: "LEARN-BA-12M",
        description: "12-month SETA-accredited business administration learnership",
        category: "learnership",
        unitPrice: 65000,
        quantity: 50,
        reorderLevel: 10,
        unit: "learner",
      },
    }),
    prisma.product.create({
      data: {
        name: "Leadership Workbook (per unit)",
        sku: "MAT-WB-LEAD",
        description: "Comprehensive leadership development workbook",
        category: "materials",
        unitPrice: 350,
        quantity: 120,
        reorderLevel: 30,
        unit: "unit",
      },
    }),
    prisma.product.create({
      data: {
        name: "Entrepreneurship Accredited Course",
        sku: "ACC-ENTR-6M",
        description: "6-month accredited entrepreneurship qualification",
        category: "accredited",
        unitPrice: 38000,
        quantity: 30,
        reorderLevel: 5,
        unit: "learner",
      },
    }),
    prisma.product.create({
      data: {
        name: "Team Building Facilitation (1 day)",
        sku: "TRAIN-TB-1D",
        description: "Full-day team building facilitation session",
        category: "training",
        unitPrice: 15000,
        quantity: 999,
        reorderLevel: 0,
        unit: "session",
      },
    }),
    prisma.product.create({
      data: {
        name: "Coaching Session (per hour)",
        sku: "COACH-HR-1",
        description: "Individual coaching session - 1 hour",
        category: "coaching",
        unitPrice: 2500,
        quantity: 999,
        reorderLevel: 0,
        unit: "hour",
      },
    }),
    prisma.product.create({
      data: {
        name: "Training Manual Set",
        sku: "MAT-MAN-SET",
        description: "Complete training manual set for facilitators",
        category: "materials",
        unitPrice: 850,
        quantity: 8,
        reorderLevel: 15,
        unit: "set",
      },
    }),
  ]);

  const sale1 = await prisma.sale.create({
    data: {
      customerId: customers[0].id,
      saleDate: new Date("2025-11-15"),
      status: "completed",
      totalAmount: 73000,
      notes: "Annual leadership training package",
      items: {
        create: [
          { productId: products[1].id, quantity: 2, unitPrice: 28000, discount: 0 },
          { productId: products[3].id, quantity: 40, unitPrice: 350, discount: 500 },
        ],
      },
    },
    include: { items: true },
  });

  const sale2 = await prisma.sale.create({
    data: {
      customerId: customers[1].id,
      saleDate: new Date("2026-01-20"),
      status: "completed",
      totalAmount: 45000,
      notes: "Executive coaching engagement",
      items: {
        create: [{ productId: products[0].id, quantity: 1, unitPrice: 45000, discount: 0 }],
      },
    },
  });

  const sale3 = await prisma.sale.create({
    data: {
      customerId: customers[2].id,
      saleDate: new Date("2026-02-10"),
      status: "confirmed",
      totalAmount: 12500,
      notes: "Monthly coaching sessions",
      items: {
        create: [{ productId: products[6].id, quantity: 5, unitPrice: 2500, discount: 0 }],
      },
    },
  });

  const sale4 = await prisma.sale.create({
    data: {
      customerId: customers[3].id,
      saleDate: new Date("2026-03-01"),
      status: "draft",
      totalAmount: 65000,
      notes: "Learnership programme for admin team",
      items: {
        create: [{ productId: products[2].id, quantity: 1, unitPrice: 65000, discount: 0 }],
      },
    },
  });

  const invoice1 = await prisma.invoice.create({
    data: {
      invoiceNumber: "RZD-2026-0001",
      customerId: customers[0].id,
      saleId: sale1.id,
      issueDate: new Date("2025-11-15"),
      dueDate: new Date("2025-12-15"),
      status: "paid",
      subtotal: 73000,
      taxRate: 15,
      taxAmount: 10950,
      total: 83950,
      items: {
        create: [
          { description: "Team Leadership Training (2 days) x2", quantity: 2, unitPrice: 28000, amount: 56000 },
          { description: "Leadership Workbook x40", quantity: 40, unitPrice: 350, amount: 14000 },
          { description: "Discount", quantity: 1, unitPrice: -500, amount: -500 },
        ],
      },
    },
  });

  const invoice2 = await prisma.invoice.create({
    data: {
      invoiceNumber: "RZD-2026-0002",
      customerId: customers[1].id,
      saleId: sale2.id,
      issueDate: new Date("2026-01-20"),
      dueDate: new Date("2026-02-20"),
      status: "paid",
      subtotal: 45000,
      taxRate: 15,
      taxAmount: 6750,
      total: 51750,
      items: {
        create: [
          { description: "Executive Business Coaching (6 months)", quantity: 1, unitPrice: 45000, amount: 45000 },
        ],
      },
    },
  });

  const invoice3 = await prisma.invoice.create({
    data: {
      invoiceNumber: "RZD-2026-0003",
      customerId: customers[2].id,
      saleId: sale3.id,
      issueDate: new Date("2026-02-10"),
      dueDate: new Date("2026-03-10"),
      status: "sent",
      subtotal: 12500,
      taxRate: 15,
      taxAmount: 1875,
      total: 14375,
      items: {
        create: [
          { description: "Coaching Session (per hour) x5", quantity: 5, unitPrice: 2500, amount: 12500 },
        ],
      },
    },
  });

  const invoice4 = await prisma.invoice.create({
    data: {
      invoiceNumber: "RZD-2026-0004",
      customerId: customers[3].id,
      saleId: sale4.id,
      issueDate: new Date("2026-03-01"),
      dueDate: new Date("2026-03-31"),
      status: "draft",
      subtotal: 65000,
      taxRate: 15,
      taxAmount: 9750,
      total: 74750,
      items: {
        create: [
          { description: "Business Administration Learnership", quantity: 1, unitPrice: 65000, amount: 65000 },
        ],
      },
    },
  });

  await prisma.payment.createMany({
    data: [
      {
        invoiceId: invoice1.id,
        amount: 83950,
        paymentDate: new Date("2025-12-10"),
        method: "eft",
        reference: "EFT-20251210-001",
      },
      {
        invoiceId: invoice2.id,
        amount: 51750,
        paymentDate: new Date("2026-02-15"),
        method: "eft",
        reference: "EFT-20260215-002",
      },
    ],
  });

  const now = new Date();
  const addDays = (days: number, hours = 10) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hours, 0, 0, 0);
    return d;
  };

  const bookings = await Promise.all([
    prisma.booking.create({
      data: {
        customerId: customers[2].id,
        title: "Monthly Coaching Check-in",
        type: "coaching",
        scheduledAt: addDays(0, 14),
        duration: 60,
        location: "online",
        status: "confirmed",
        notes: "Review Q2 business goals and action items",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.booking.create({
      data: {
        customerId: customers[0].id,
        title: "Leadership Training Workshop",
        type: "training",
        scheduledAt: addDays(0, 9),
        duration: 480,
        location: "client_site",
        status: "confirmed",
        notes: "Full-day workshop for 20 managers at Mining Corp SA",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.booking.create({
      data: {
        leadId: leads[1].id,
        title: "Executive Coaching Discovery Call",
        type: "consultation",
        scheduledAt: addDays(1, 11),
        duration: 45,
        location: "online",
        status: "scheduled",
        notes: "Initial consultation for CEO coaching programme",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.booking.create({
      data: {
        customerId: customers[1].id,
        title: "Team Performance Follow-up",
        type: "follow_up",
        scheduledAt: addDays(2, 10),
        duration: 90,
        location: "online",
        status: "scheduled",
        notes: "Follow-up on admin team training outcomes",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.booking.create({
      data: {
        leadId: leads[0].id,
        title: "Team Training Proposal Meeting",
        type: "consultation",
        scheduledAt: addDays(3, 15),
        duration: 60,
        location: "office",
        status: "scheduled",
        notes: "Present leadership training proposal for 15 staff",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.booking.create({
      data: {
        customerId: customers[3].id,
        title: "Learnership Programme Kickoff",
        type: "workshop",
        scheduledAt: addDays(5, 8),
        duration: 240,
        location: "client_site",
        status: "scheduled",
        notes: "Orientation session for admin team learnership",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.booking.create({
      data: {
        leadId: leads[2].id,
        title: "SETA Learnership Consultation",
        type: "consultation",
        scheduledAt: addDays(7, 13),
        duration: 60,
        location: "online",
        status: "scheduled",
        notes: "Discuss SETA-accredited learnership requirements",
        assignedTo: "Zoh Mashabane",
      },
    }),
    prisma.booking.create({
      data: {
        customerId: customers[0].id,
        title: "Quarterly Business Review",
        type: "coaching",
        scheduledAt: addDays(-2, 10),
        duration: 90,
        location: "online",
        status: "completed",
        notes: "Completed quarterly review session",
        assignedTo: "Zoh Mashabane",
      },
    }),
  ]);

  console.log("Seed data created successfully!");
  console.log(`  Leads: ${leads.length}`);
  console.log(`  Customers: ${customers.length}`);
  console.log(`  Products: ${products.length}`);
  console.log(`  Sales: 4`);
  console.log(`  Invoices: 4`);
  console.log(`  Bookings: ${bookings.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
