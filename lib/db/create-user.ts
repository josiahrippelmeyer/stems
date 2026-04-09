import { auth } from "../auth";

const email = process.argv[2];
const password = process.argv[3];
const name = process.argv[4] || "Admin";

if (!email || !password) {
  console.error("Usage: npx tsx lib/db/create-user.ts <email> <password> [name]");
  process.exit(1);
}

async function main() {
  const result = await auth.api.signUpEmail({
    body: { email, password, name },
  });

  if (!result) {
    console.error("Failed to create user");
    process.exit(1);
  }

  console.log(`User created: ${email}`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
