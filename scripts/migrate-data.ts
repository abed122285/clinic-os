import * as fs from "node:fs";
import * as path from "node:path";
import { db } from "../src/server/data/db";
import * as schema from "../src/server/data/schema";
import { hashPassword } from "../src/server/data/seed";
import type { Role } from "../src/lib/types";

const DATA_FILE = path.join(process.cwd(), ".data", "workspace.json");

// Hardcoded seed organizations and users that were previously in seed.ts
const organizations = [
  { id: "org_riyadh", name: "Riyadh Dental Studio", plan: "Pro" },
  { id: "org_jeddah", name: "Jeddah Medical Center", plan: "Starter" },
];

const seedUsers = [
  {
    id: "usr_amal",
    email: "owner@clinic.test",
    name: "Amal Al-Otaibi",
    role: "owner" as Role,
    organizationId: "org_riyadh",
    demoPassword: "Owner#12345",
  },
  {
    id: "usr_sara",
    email: "staff@clinic.test",
    name: "Sara Al-Qahtani",
    role: "staff" as Role,
    organizationId: "org_riyadh",
    demoPassword: "Staff#12345",
  },
  {
    id: "usr_fahad",
    email: "analyst@clinic.test",
    name: "Fahad Al-Harbi",
    role: "analyst" as Role,
    organizationId: "org_riyadh",
    demoPassword: "Analyst#12345",
  },
  {
    id: "usr_khalid",
    email: "owner@jeddah.test",
    name: "Khalid Al-Madani",
    role: "owner" as Role,
    organizationId: "org_jeddah",
    demoPassword: "Owner#12345",
  },
];

async function main() {
  console.log("Starting data migration from workspace.json to PostgreSQL...");

  // 1. Insert Organizations
  for (const org of organizations) {
    await db.insert(schema.organizations).values({
      id: org.id,
      name: org.name,
      plan: org.plan,
    }).onConflictDoNothing();
  }
  console.log("Organizations migrated.");

  // 2. Insert Users
  for (const user of seedUsers) {
    await db.insert(schema.users).values({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      organizationId: user.organizationId,
      passwordHash: hashPassword(user.demoPassword),
    }).onConflictDoNothing();
  }
  console.log("Users migrated.");

  if (!fs.existsSync(DATA_FILE)) {
    console.log(`Legacy workspace data not found at ${DATA_FILE}. Skipping workspace migration.`);
    process.exit(0);
  }

  const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  
  // 3. Migrate Departments
  if (data.departments) {
    for (const orgId of Object.keys(data.departments)) {
      for (const dept of data.departments[orgId]) {
        await db.insert(schema.departments).values({
          id: dept.id,
          organizationId: orgId,
          name: dept.name,
          description: dept.description,
          status: dept.status,
          createdAt: new Date(dept.createdAt),
          updatedAt: new Date(dept.updatedAt),
        }).onConflictDoNothing();
      }
    }
    console.log("Departments migrated.");
  }

  // 4. Migrate Services
  if (data.services) {
    for (const orgId of Object.keys(data.services)) {
      for (const svc of data.services[orgId]) {
        await db.insert(schema.services).values({
          id: svc.id,
          organizationId: orgId,
          name: svc.name,
          description: svc.description,
          departmentId: svc.departmentId,
          durationMinutes: svc.durationMinutes,
          price: svc.price,
          currency: svc.currency,
          bookingEnabled: svc.bookingEnabled,
          status: svc.status,
          aliases: svc.aliases ?? [],
          createdAt: new Date(svc.createdAt),
          updatedAt: new Date(svc.updatedAt),
        }).onConflictDoNothing();
      }
    }
    console.log("Services migrated.");
  }

  // 5. Migrate Faqs
  if (data.faqs) {
    for (const orgId of Object.keys(data.faqs)) {
      for (const faq of data.faqs[orgId]) {
        await db.insert(schema.faqs).values({
          id: faq.id,
          organizationId: orgId,
          question: faq.question,
          answer: faq.answer,
          status: faq.status,
          createdAt: new Date(faq.createdAt),
          updatedAt: new Date(faq.updatedAt),
        }).onConflictDoNothing();
      }
    }
    console.log("Faqs migrated.");
  }

  // 6. Migrate Knowledge
  if (data.knowledge) {
    for (const orgId of Object.keys(data.knowledge)) {
      for (const knw of data.knowledge[orgId]) {
        await db.insert(schema.knowledge).values({
          id: knw.id,
          organizationId: orgId,
          category: knw.category,
          title: knw.title,
          content: knw.content,
          status: knw.status,
          createdAt: new Date(knw.createdAt),
          updatedAt: new Date(knw.updatedAt),
        }).onConflictDoNothing();
      }
    }
    console.log("Knowledge migrated.");
  }

  // 7. Migrate WhatsApp Instances
  if (data.instances) {
    for (const inst of data.instances) {
      await db.insert(schema.whatsappInstances).values({
        id: inst.id,
        organizationId: inst.organizationId,
        provider: inst.provider,
        instanceName: inst.instanceName,
        phoneNumber: inst.phoneNumber,
        status: inst.status,
        enabled: inst.enabled,
        aiEnabled: inst.aiEnabled,
        lastSyncAt: inst.lastSyncAt ? new Date(inst.lastSyncAt) : null,
        errorState: inst.errorState,
        createdAt: new Date(inst.createdAt),
        updatedAt: new Date(inst.updatedAt),
      }).onConflictDoNothing();
    }
    console.log("WhatsApp Instances migrated.");
  }

  // 8. Migrate Contacts
  if (data.contacts) {
    for (const orgId of Object.keys(data.contacts)) {
      for (const contact of data.contacts[orgId]) {
        await db.insert(schema.contacts).values({
          id: contact.id,
          organizationId: orgId,
          phone: contact.phone,
          displayName: contact.displayName,
          whatsappJid: contact.whatsappJid,
          lastSeenAt: new Date(contact.lastSeenAt),
          createdAt: new Date(contact.createdAt),
          updatedAt: new Date(contact.updatedAt),
        }).onConflictDoNothing();
      }
    }
    console.log("Contacts migrated.");
  }

  // 9. Migrate Conversations
  if (data.conversations) {
    for (const orgId of Object.keys(data.conversations)) {
      for (const conv of data.conversations[orgId]) {
        await db.insert(schema.conversations).values({
          id: conv.id,
          organizationId: orgId,
          contactId: conv.contactId,
          whatsappInstanceId: conv.whatsappInstanceId,
          status: conv.status,
          aiEnabled: conv.aiEnabled,
          handoffRequired: conv.handoffRequired,
          handoffReason: conv.handoffReason,
          handoffPriority: conv.handoffPriority,
          pendingBooking: conv.pendingBooking,
          lastMessageAt: new Date(conv.lastMessageAt),
          createdAt: new Date(conv.createdAt),
          updatedAt: new Date(conv.updatedAt),
        }).onConflictDoNothing();
      }
    }
    console.log("Conversations migrated.");
  }

  // 10. Migrate Messages
  if (data.messages) {
    for (const orgId of Object.keys(data.messages)) {
      for (const msg of data.messages[orgId]) {
        await db.insert(schema.messages).values({
          id: msg.id,
          organizationId: orgId,
          conversationId: msg.conversationId,
          externalMessageId: msg.externalMessageId,
          direction: msg.direction,
          senderType: msg.senderType,
          content: msg.content,
          messageType: msg.messageType,
          status: msg.status,
          provider: msg.provider,
          providerMessageId: msg.providerMessageId,
          providerError: msg.providerError,
          createdAt: new Date(msg.createdAt),
        }).onConflictDoNothing();
      }
    }
    console.log("Messages migrated.");
  }

  // 11. Migrate Appointments
  if (data.appointments) {
    for (const orgId of Object.keys(data.appointments)) {
      for (const appt of data.appointments[orgId]) {
        await db.insert(schema.appointments).values({
          id: appt.id,
          organizationId: orgId,
          contactId: appt.contactId,
          conversationId: appt.conversationId,
          serviceId: appt.serviceId,
          serviceName: appt.serviceName,
          departmentId: appt.departmentId,
          date: appt.date,
          startTime: appt.startTime,
          endTime: appt.endTime,
          status: appt.status,
          source: appt.source,
          providerId: appt.providerId,
          notes: appt.notes,
          reference: appt.reference,
          createdAt: new Date(appt.createdAt),
          updatedAt: new Date(appt.updatedAt),
        }).onConflictDoNothing();
      }
    }
    console.log("Appointments migrated.");
  }

  console.log("Migration complete!");
  process.exit(0);
}

main().catch(console.error);
