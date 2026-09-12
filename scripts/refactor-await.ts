import { Project, SyntaxKind, CallExpression } from "ts-morph";
import * as path from "node:path";

const project = new Project({
  tsConfigFilePath: "tsconfig.json",
});

const repoNames = [
  "servicesRepository",
  "faqsRepository",
  "knowledgeRepository",
  "departmentsRepository",
  "contactsRepository",
  "conversationsRepository",
  "messagesRepository",
  "instancesRepository",
  "appointmentsRepository"
];

const seedFunctions = [
  "findUserByEmail",
  "getUserById",
  "getOrganization",
  "getTeamMembers",
  "getWorkspaceCounts"
];

let count = 0;

for (const sourceFile of project.getSourceFiles()) {
  const fp = sourceFile.getFilePath();
  if (fp.includes("repository.ts") || fp.includes("seed.ts") || fp.includes("migrate-data.ts") || fp.includes("schema.ts")) {
    continue;
  }

  let changed = false;

  const calls = sourceFile.getDescendantsOfKind(SyntaxKind.CallExpression);
  
  for (const call of calls) {
    if (call.wasForgotten()) continue;
    
    let isTarget = false;
    const expr = call.getExpression();
    
    if (expr.isKind(SyntaxKind.PropertyAccessExpression)) {
      const obj = expr.getExpression().getText();
      if (repoNames.includes(obj)) {
        isTarget = true;
      }
    } else if (expr.isKind(SyntaxKind.Identifier)) {
      if (seedFunctions.includes(expr.getText())) {
        isTarget = true;
      }
    }
    
    if (isTarget) {
      const parent = call.getParent();
      // If it's not already awaited
      if (parent && !parent.isKind(SyntaxKind.AwaitExpression)) {
        // We replace it with `(await call)`
        // ts-morph node replacement:
        call.replaceWithText(`(await ${call.getText()})`);
        changed = true;
      }
    }
  }

  if (changed) {
    // Make sure containing functions are async
    const awaits = sourceFile.getDescendantsOfKind(SyntaxKind.AwaitExpression);
    for (const aw of awaits) {
      if (aw.wasForgotten()) continue;
      const func = aw.getFirstAncestorByKind(SyntaxKind.FunctionDeclaration) ||
                   aw.getFirstAncestorByKind(SyntaxKind.ArrowFunction) ||
                   aw.getFirstAncestorByKind(SyntaxKind.MethodDeclaration);
                   
      if (func && !func.isAsync()) {
        func.setIsAsync(true);
      }
    }
    
    // Clean up unnecessary parens like `const x = (await get());` -> `const x = await get();`
    // We can just format or let it be. The compiler doesn't care about extra parens.
    sourceFile.saveSync();
    console.log("Updated", fp);
    count++;
  }
}

console.log("Updated", count, "files.");
