/**
 * Executable Firestore Security Rules tests.
 *
 * Run with:
 *   npm run test:rules
 *
 * These tests use only the Firestore Emulator. They do not connect to the
 * production Firebase project.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";

import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

const PROJECT_ID = "demo-portfolio-rules";
const BOOTSTRAP_ADMIN_EMAIL = "sufyanhabib80@gmail.com";

let testEnv: Awaited<ReturnType<typeof initializeTestEnvironment>>;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
    },
  });
});

after(async () => {
  await testEnv?.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

function anonymousDb() {
  return testEnv.unauthenticatedContext().firestore();
}

function userDb(uid = "reader-one", emailVerified = true) {
  return testEnv
    .authenticatedContext(uid, {
      email: uid + "@example.com",
      email_verified: emailVerified,
    })
    .firestore();
}

function anonymousUserDb(uid = "anonymous-reader") {
  return testEnv
    .authenticatedContext(uid, {
      email_verified: false,
      firebase: {
        identities: {},
        sign_in_provider: "anonymous",
      },
    })
    .firestore();
}

function bootstrapAdminDb(emailVerified = true) {
  return testEnv
    .authenticatedContext("bootstrap-owner", {
      email: BOOTSTRAP_ADMIN_EMAIL,
      email_verified: emailVerified,
    })
    .firestore();
}

function registryAdminDb(uid = "registry-admin") {
  return userDb(uid, true);
}

async function seedDocument(path: string, data: Record<string, unknown>): Promise<void> {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), path), data);
  });
}

function validContactMessage(overrides = {}) {
  return {
    senderName: "Example Visitor",
    senderEmail: "visitor@example.com",
    message: "I would like to discuss a portfolio project.",
    status: "new",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

test("the default-deny catch-all blocks unknown collections", async () => {
  const db = anonymousDb();
  await assertFails(getDoc(doc(db, "unlistedCollection", "document-one")));
});

test("a verified user can create and update only their own profile fields", async () => {
  const uid = "profile-owner";
  const db = userDb(uid);
  const profileRef = doc(db, "users", uid);

  await assertSucceeds(
    setDoc(profileRef, {
      uid,
      displayName: "Profile Owner",
      email: uid + "@example.com",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

  await assertSucceeds(
    updateDoc(profileRef, {
      displayName: "Updated Profile Owner",
      updatedAt: serverTimestamp(),
    }),
  );

  await assertFails(
    updateDoc(profileRef, {
      email: "changed@example.com",
      updatedAt: serverTimestamp(),
    }),
  );

  await assertFails(getDoc(doc(userDb("different-user"), "users", uid)));
  await assertFails(getDocs(collection(db, "users")));
});

test("users cannot create profiles for another UID or inject privilege fields", async () => {
  const db = userDb("profile-owner");

  await assertFails(
    setDoc(doc(db, "users", "someone-else"), {
      uid: "someone-else",
      displayName: "Forged Profile",
      email: "someone-else@example.com",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

  await assertFails(
    setDoc(doc(db, "users", "profile-owner"), {
      uid: "profile-owner",
      displayName: "Profile Owner",
      email: "profile-owner@example.com",
      isAdmin: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
});

test("the admin registry is readable only by its owner and cannot be client-written", async () => {
  await seedDocument("admins/registry-admin", { role: "admin" });

  const adminDb = registryAdminDb();
  await assertSucceeds(getDoc(doc(adminDb, "admins", "registry-admin")));
  await assertFails(getDocs(collection(adminDb, "admins")));
  await assertFails(
    getDoc(doc(userDb("ordinary-user"), "admins", "registry-admin")),
  );
  await assertFails(
    setDoc(doc(adminDb, "admins", "another-admin"), { role: "admin" }),
  );
});

test("public visitors can submit a valid contact message but cannot read the inbox", async () => {
  const db = anonymousDb();

  await assertSucceeds(
    setDoc(
      doc(db, "contactMessages", "public-message-one"),
      validContactMessage(),
    ),
  );

  await assertFails(getDocs(collection(db, "contactMessages")));
  await assertFails(
    getDoc(doc(db, "contactMessages", "public-message-one")),
  );
});

test("contact submission rejects forged identity and invalid initial status", async () => {
  const anonymous = anonymousDb();

  await assertFails(
    setDoc(
      doc(anonymous, "contactMessages", "spoofed-sender"),
      validContactMessage({ senderUid: "another-user" }),
    ),
  );

  await assertFails(
    setDoc(
      doc(anonymous, "contactMessages", "wrong-status"),
      validContactMessage({ status: "archived" }),
    ),
  );
});

test("bootstrap and registry admins can list the private contact inbox", async () => {
  await seedDocument("admins/registry-admin", { role: "admin" });
  await seedDocument("contactMessages/inbox-message", {
    senderName: "Visitor",
    senderEmail: "visitor@example.com",
    message: "Please contact me about the website.",
    status: "new",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  await assertSucceeds(
    getDocs(collection(bootstrapAdminDb(), "contactMessages")),
  );
  await assertSucceeds(
    getDocs(collection(registryAdminDb(), "contactMessages")),
  );
  await assertFails(
    getDocs(collection(userDb("ordinary-user"), "contactMessages")),
  );
  await assertFails(
    getDocs(collection(bootstrapAdminDb(false), "contactMessages")),
  );
});

test("public users can query published articles but not drafts", async () => {
  await seedDocument("articles/published-article", {
    status: "published",
    title: "Published",
  });
  await seedDocument("articles/draft-article", {
    status: "draft",
    title: "Draft",
  });

  const publicDb = anonymousDb();

  await assertSucceeds(
    getDoc(doc(publicDb, "articles", "published-article")),
  );
  await assertFails(
    getDoc(doc(publicDb, "articles", "draft-article")),
  );
  await assertSucceeds(
    getDocs(
      query(
        collection(publicDb, "articles"),
        where("status", "==", "published"),
      ),
    ),
  );
  await assertFails(
    getDocs(
      query(
        collection(publicDb, "articles"),
        where("status", "==", "draft"),
      ),
    ),
  );
});

test("registry admins can query draft articles and projects", async () => {
  await seedDocument("admins/registry-admin", { role: "admin" });
  await seedDocument("articles/private-draft", { status: "draft" });
  await seedDocument("projects/private-draft", { status: "draft" });

  const adminDb = registryAdminDb();

  await assertSucceeds(
    getDocs(
      query(
        collection(adminDb, "articles"),
        where("status", "==", "draft"),
      ),
    ),
  );
  await assertSucceeds(
    getDocs(
      query(
        collection(adminDb, "projects"),
        where("status", "==", "draft"),
      ),
    ),
  );
  await assertFails(
    getDocs(
      query(
        collection(userDb("ordinary-user"), "projects"),
        where("status", "==", "draft"),
      ),
    ),
  );
});

test("public article view counters may only increase by exactly one", async () => {
  const db = anonymousDb();
  const statsRef = doc(db, "articleStats", "view-counter");

  await assertSucceeds(
    setDoc(statsRef, {
      articleId: "view-counter",
      views: 1,
      likesCount: 0,
      updatedAt: serverTimestamp(),
    }),
  );

  await assertSucceeds(
    updateDoc(statsRef, {
      views: 2,
      updatedAt: serverTimestamp(),
    }),
  );

  await assertFails(
    updateDoc(statsRef, {
      views: 4,
      updatedAt: serverTimestamp(),
    }),
  );
});

test("unauthenticated users cannot create or increment likes counters", async () => {
  const db = anonymousDb();

  await assertFails(
    setDoc(doc(db, "articleStats", "forged-like-create"), {
      articleId: "forged-like-create",
      views: 0,
      likesCount: 1,
      updatedAt: serverTimestamp(),
    }),
  );

  await seedDocument("articleStats/forged-like-update", {
    articleId: "forged-like-update",
    views: 0,
    likesCount: 0,
    updatedAt: Timestamp.now(),
  });

  await assertFails(
    updateDoc(doc(db, "articleStats", "forged-like-update"), {
      likesCount: 1,
      updatedAt: serverTimestamp(),
    }),
  );
});

test("a verified user can atomically add claps and the counter follows", async () => {
  const uid = "verified-reader";
  const db = userDb(uid);
  const articleId = "atomic-story";
  const likeId = articleId + "__" + uid;
  const likeRef = doc(db, "articleLikes", likeId);
  const statsRef = doc(db, "articleStats", articleId);

  await runTransaction(db, async (transaction) => {
    const [likeSnapshot, statsSnapshot] = await Promise.all([
      transaction.get(likeRef),
      transaction.get(statsRef),
    ]);

    if (!likeSnapshot.exists()) {
      transaction.set(likeRef, {
        articleId,
        userId: uid,
        claps: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (!statsSnapshot.exists()) {
        transaction.set(statsRef, {
          articleId,
          views: 0,
          likesCount: 1,
          uniqueLikers: 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        transaction.update(statsRef, {
          likesCount: statsSnapshot.data().likesCount + 1,
          uniqueLikers: 1,
          updatedAt: serverTimestamp(),
        });
      }
    }
  });

  await assertSucceeds(getDoc(likeRef));
  await assertFails(
    getDoc(doc(userDb("other-reader"), "articleLikes", likeId)),
  );
  await assertFails(getDocs(collection(db, "articleLikes")));

  await runTransaction(db, async (transaction) => {
    const [likeSnapshot, statsSnapshot] = await Promise.all([
      transaction.get(likeRef),
      transaction.get(statsRef),
    ]);

    if (likeSnapshot.exists() && statsSnapshot.exists()) {
      transaction.update(likeRef, {
        claps: likeSnapshot.data().claps + 1,
        updatedAt: serverTimestamp(),
      });
      transaction.update(statsRef, {
        likesCount: statsSnapshot.data().likesCount + 1,
        uniqueLikers: 1,
        updatedAt: serverTimestamp(),
      });
    }
  });

  const statsSnapshot = await assertSucceeds(getDoc(statsRef));
  assert.equal(statsSnapshot.data()?.likesCount, 2);
  await assertSucceeds(getDoc(likeRef));
  await assertFails(deleteDoc(likeRef));
});

test("the currently deployed one-like client stays compatible during rollout", async () => {
  const uid = "legacy-reader";
  const db = userDb(uid);
  const articleId = "legacy-like-story";
  const likeRef = doc(db, "articleLikes", articleId + "__" + uid);
  const statsRef = doc(db, "articleStats", articleId);

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const [likeSnapshot, statsSnapshot] = await Promise.all([
        transaction.get(likeRef),
        transaction.get(statsRef),
      ]);
      if (!likeSnapshot.exists() && !statsSnapshot.exists()) {
        transaction.set(likeRef, {
          articleId,
          userId: uid,
          createdAt: serverTimestamp(),
        });
        transaction.set(statsRef, {
          articleId,
          views: 0,
          likesCount: 1,
          updatedAt: serverTimestamp(),
        });
      }
    }),
  );

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const [likeSnapshot, statsSnapshot] = await Promise.all([
        transaction.get(likeRef),
        transaction.get(statsRef),
      ]);
      if (likeSnapshot.exists() && statsSnapshot.exists()) {
        transaction.delete(likeRef);
        transaction.update(statsRef, {
          likesCount: statsSnapshot.data().likesCount - 1,
          updatedAt: serverTimestamp(),
        });
      }
    }),
  );

  const finalStats = await assertSucceeds(getDoc(statsRef));
  assert.equal(finalStats.data()?.likesCount, 0);
});

test("a like cannot be written without the matching atomic stats increment", async () => {
  const uid = "verified-reader";
  const db = userDb(uid);
  const articleId = "unpaired-like";
  const likeId = articleId + "__" + uid;

  await seedDocument("articleStats/" + articleId, {
    articleId,
    views: 0,
    likesCount: 0,
    updatedAt: Timestamp.now(),
  });

  await assertFails(
    setDoc(doc(db, "articleLikes", likeId), {
      articleId,
      userId: uid,
      claps: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
});

test("a composite like ID at the maximum supported component lengths is accepted", async () => {
  const uid = "u".repeat(128);
  const articleId = "a".repeat(128);
  const db = userDb(uid);
  const likeId = articleId + "__" + uid;
  const likeRef = doc(db, "articleLikes", likeId);
  const statsRef = doc(db, "articleStats", articleId);

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const [likeSnapshot, statsSnapshot] = await Promise.all([
        transaction.get(likeRef),
        transaction.get(statsRef),
      ]);

      if (!likeSnapshot.exists()) {
        transaction.set(likeRef, {
          articleId,
          userId: uid,
          claps: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        transaction.set(statsRef, {
          articleId,
          views: 0,
          likesCount: 1,
          uniqueLikers: 1,
          updatedAt: serverTimestamp(),
        });
      }
    }),
  );
});

test("a verified user can create, list, read and delete only their own bookmarks", async () => {
  const uid = "bookmark-owner";
  const otherUid = "bookmark-other";
  const db = userDb(uid);
  const articleId = "saved-story";
  const bookmarkId = uid + "__" + articleId;
  const bookmarkRef = doc(db, "userBookmarks", bookmarkId);

  await seedDocument("userBookmarks/" + otherUid + "__other-story", {
    userId: otherUid,
    articleId: "other-story",
    createdAt: Timestamp.now(),
  });

  await assertSucceeds(
    setDoc(bookmarkRef, {
      articleId,
      userId: uid,
      createdAt: serverTimestamp(),
    }),
  );

  await assertSucceeds(getDoc(bookmarkRef));
  await assertFails(
    getDoc(doc(userDb(otherUid), "userBookmarks", bookmarkId)),
  );
  await assertSucceeds(
    getDocs(
      query(
        collection(db, "userBookmarks"),
        where("userId", "==", uid),
      ),
    ),
  );
  await assertFails(getDocs(collection(db, "userBookmarks")));
  await assertFails(
    updateDoc(bookmarkRef, { articleId: "changed-story" }),
  );
  await assertSucceeds(deleteDoc(bookmarkRef));
});

test("a verified user can post a comment but cannot forge an admin badge", async () => {
  const db = userDb("comment-owner");

  const commentRef = await assertSucceeds(
    addDoc(collection(db, "articleComments"), {
      articleId: "commented-story",
      authorUid: "comment-owner",
      authorName: "Comment Owner",
      content: "This is a useful tutorial.",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

  await assertSucceeds(getDoc(commentRef));
  await assertSucceeds(getDocs(collection(anonymousDb(), "articleComments")));
  await assertFails(
    updateDoc(commentRef, {
      content: "Edited after posting.",
      updatedAt: serverTimestamp(),
    }),
  );

  await assertFails(
    addDoc(collection(db, "articleComments"), {
      articleId: "commented-story",
      authorUid: "comment-owner",
      authorName: "Comment Owner",
      content: "Attempt to forge an admin badge.",
      isAuthorAdmin: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

  await assertSucceeds(deleteDoc(commentRef));
});

test("a user cannot post or delete a comment as another author", async () => {
  const db = userDb("comment-owner");

  await assertFails(
    addDoc(collection(db, "articleComments"), {
      articleId: "commented-story",
      authorUid: "different-user",
      authorName: "Different User",
      content: "Spoofed author identity.",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

  await seedDocument("articleComments/other-users-comment", {
    articleId: "commented-story",
    authorUid: "different-user",
    authorName: "Different User",
    content: "Existing comment.",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  await assertFails(
    deleteDoc(doc(db, "articleComments", "other-users-comment")),
  );
});

test("a registry admin can delete a comment without owning it", async () => {
  await seedDocument("admins/registry-admin", { role: "admin" });
  await seedDocument("articleComments/moderated-comment", {
    articleId: "commented-story",
    authorUid: "original-author",
    authorName: "Original Author",
    content: "Comment awaiting moderation.",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  await assertSucceeds(
    deleteDoc(
      doc(registryAdminDb(), "articleComments", "moderated-comment"),
    ),
  );
});

test("unverified users cannot use authenticated engagement writes", async () => {
  const db = userDb("unverified-user", false);

  await assertFails(
    setDoc(doc(db, "userBookmarks", "unverified-user__story"), {
      articleId: "story",
      userId: "unverified-user",
      createdAt: serverTimestamp(),
    }),
  );

  await assertFails(
    addDoc(collection(db, "articleComments"), {
      articleId: "story",
      authorUid: "unverified-user",
      authorName: "Unverified User",
      content: "This should be denied.",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
});

test("anonymous Firebase users can clap 10 times but cannot exceed the limit", async () => {
  const uid = "anonymous-reader";
  const db = anonymousUserDb(uid);
  const articleId = "anonymous-story";
  const likeId = articleId + "__" + uid;
  const likeRef = doc(db, "articleLikes", likeId);
  const statsRef = doc(db, "articleStats", articleId);

  for (let clap = 0; clap < 10; clap += 1) {
    await assertSucceeds(runTransaction(db, async (transaction) => {
      const [likeSnapshot, statsSnapshot] = await Promise.all([
        transaction.get(likeRef),
        transaction.get(statsRef),
      ]);

      if (!likeSnapshot.exists()) {
        transaction.set(likeRef, {
          articleId,
          userId: uid,
          claps: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        transaction.set(statsRef, {
          articleId,
          views: 0,
          likesCount: 1,
          uniqueLikers: 1,
          updatedAt: serverTimestamp(),
        });
      } else if (statsSnapshot.exists()) {
        transaction.update(likeRef, {
          claps: likeSnapshot.data().claps + 1,
          updatedAt: serverTimestamp(),
        });
        transaction.update(statsRef, {
          likesCount: statsSnapshot.data().likesCount + 1,
          uniqueLikers: statsSnapshot.data().uniqueLikers,
          updatedAt: serverTimestamp(),
        });
      }
    }));
  }

  const ownLike = await assertSucceeds(getDoc(likeRef));
  assert.equal(ownLike.exists(), true);

  await assertFails(
    getDoc(doc(anonymousUserDb("another-anonymous-reader"), "articleLikes", likeId)),
  );

  await assertFails(runTransaction(db, async (transaction) => {
      const [likeSnapshot, statsSnapshot] = await Promise.all([
        transaction.get(likeRef),
        transaction.get(statsRef),
      ]);
      if (likeSnapshot.exists() && statsSnapshot.exists()) {
        transaction.update(likeRef, {
          claps: likeSnapshot.data().claps + 1,
          updatedAt: serverTimestamp(),
        });
        transaction.update(statsRef, {
          likesCount: statsSnapshot.data().likesCount + 1,
          uniqueLikers: statsSnapshot.data().uniqueLikers,
          updatedAt: serverTimestamp(),
        });
      }
    }));

  const finalStats = await assertSucceeds(getDoc(statsRef));
  assert.equal(finalStats.data()?.likesCount, 10);
  const finalLike = await assertSucceeds(getDoc(likeRef));
  assert.equal(finalLike.data()?.claps, 10);
});

