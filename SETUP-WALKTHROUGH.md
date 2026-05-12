# How to run Research Lab — the very gentle, step-by-step version

> **Read this first.** This guide assumes nothing. Every step is small. After each step there's a **✓ Check** telling you what you should see. If you see something else, the **⚠ If…** notes right below it tell you what to do.
>
> You can't break anything by following these steps. All the operations are reversible. If something goes wrong, you can stop, start over, or ask for help.
>
> Total time: ~30 minutes the first time. ~5 seconds every day after.

---

## What you're about to do (in plain English)

You're going to:

1. Install one program on your laptop (**Node.js** — runs the app).
2. Sign up for a free cloud database account (**Supabase** — stores the data).
3. Tell the app where the database lives by pasting two values into a file.
4. Run two commands in the **Terminal** to install and start the app.
5. Open `http://localhost:3000` in your browser. You're done.

That's it. Five things. We'll do them one at a time, very slowly.

---

# PART 1 — Get the Terminal open

The Terminal is a black window where you type commands. We'll come back to it a lot, so let's open it first.

### Step 1.1 — Open Spotlight

On your Mac, press the **⌘ (Cmd) key** and the **Space bar** at the same time.

**✓ Check:** A search box appears in the middle of your screen.

### Step 1.2 — Search for Terminal

Type the word `terminal` (lowercase is fine).

**✓ Check:** "Terminal" appears in the results, probably top of the list, with a black icon.

### Step 1.3 — Open it

Press **Enter** (or click "Terminal" in the list).

**✓ Check:** A new window opens. Inside it you'll see something like:

```
Last login: Mon May 11 09:10:00 on console
samayres@MacBook ~ %
```

The `%` (or `$`) at the end is the **prompt**. It means the Terminal is ready for you to type. Whenever I say "type X and press Enter," I mean: click into this window first, then type X, then press Enter.

**⚠ If you can't find Terminal:** It's installed on every Mac. Try Spotlight again, or open Finder → Applications → Utilities → Terminal.

---

# PART 2 — Install Node.js

Node.js is the engine that runs the app. We install it once. It takes about 5 minutes.

### Step 2.1 — Open the Node.js website

In your browser, go to <https://nodejs.org>.

**✓ Check:** You see a page with two big green buttons.

### Step 2.2 — Download the LTS version

Click the **LTS** button (the one on the **left**). LTS stands for "Long-Term Support" — it's the stable version. Avoid the "Current" button.

**✓ Check:** A `.pkg` file starts downloading. The filename will look like `node-v20.18.0.pkg`.

### Step 2.3 — Open the installer

When the download finishes, click it. The installer opens.

**✓ Check:** A window appears titled "Install Node.js" with a sidebar showing steps.

### Step 2.4 — Run through the installer

Click **Continue → Continue → Agree → Install**.

It may ask for your **Mac password** (the one you use to log in to your laptop). That's normal. Type it and press Enter.

**✓ Check:** A green tick appears. It says "The installation was successful."

### Step 2.5 — Close the installer

Click **Close**. If it asks whether to move the installer to the trash, you can say yes.

### Step 2.6 — Verify Node is installed

Go back to your Terminal window. Type this and press **Enter**:

```
node --version
```

**✓ Check:** You see a line like `v20.18.0` (your number may be a bit different — anything `v18` or higher is fine).

**⚠ If you see `command not found: node`:** Quit Terminal completely (press **⌘+Q** with Terminal focused) and reopen it. Try the command again. If still broken, restart your laptop and try again.

---

# PART 3 — Sign up for Supabase (the cloud database)

This is where your data will live. It's free. No credit card required.

### Step 3.1 — Open Supabase

In your browser, go to <https://supabase.com>.

**✓ Check:** You see a homepage with a big "Start your project" button.

### Step 3.2 — Click "Start your project"

Click it.

**✓ Check:** You're taken to a sign-up page asking for an email and password, or a "Continue with GitHub" button.

### Step 3.3 — Sign up

Use either method:
- **Email + password**: enter them, click Sign Up. Supabase may send you a confirmation email — click the link in it.
- **GitHub**: click "Continue with GitHub" and authorize.

**✓ Check:** You end up on a page titled "Welcome to Supabase" or your dashboard with a sidebar.

### Step 3.4 — Don't create a project yet

If you see a "New project" button, don't click it yet. Just leave this tab open. We'll come back in Part 4.

---

# PART 4 — Create the Supabase project

### Step 4.1 — Click "New project"

In the Supabase dashboard, click the big **New project** button. If you see "Create a new organization first," do that — give it any name (e.g. your own name) and choose the free plan.

**✓ Check:** A form appears with fields for **Name**, **Database Password**, **Region**, **Pricing Plan**.

### Step 4.2 — Fill in the form

- **Name**: type `research-lab` (or any name you like).
- **Database Password**: click **Generate a password**.
- **🛑 STOP here.** A password appears (looks like random letters and numbers). **Open a Notes app** or paper and **copy/paste this password somewhere safe**. You don't need it to use the app, but you can't recover it if you ever do need it.
- **Region**: pick the one nearest you. For the UK, **London (eu-west-2)** is good. Closer = faster.
- **Pricing Plan**: leave on **Free**.

**✓ Check:** All four fields are filled in. The Free plan is selected.

### Step 4.3 — Click "Create new project"

Click the green button at the bottom.

**✓ Check:** You're sent to a project page. Something is loading — "Setting up project…" or similar. **This takes about 2 minutes.** Wait until it finishes (you'll see a green tick or the spinner stops).

**⚠ If it's been more than 5 minutes:** Refresh the page. It should be ready.

---

# PART 5 — Copy the two keys we need

The app needs two values from Supabase to talk to the database. We'll get them now.

### Step 5.1 — Open Project Settings

In the **left sidebar**, find the **gear icon** ⚙ (Project Settings). It's near the bottom. Click it.

**✓ Check:** A new sidebar appears with options like "General", "Database", "API", "Auth"…

### Step 5.2 — Click "API"

In that sidebar, click **API**.

**✓ Check:** A page loads with sections titled **Project URL**, **Project API keys**, and **JWT Settings**.

### Step 5.3 — Find the Project URL

Look at the **Project URL** section. There's a URL like `https://abcdefghij.supabase.co`.

**Click the copy button** (a small icon next to the URL).

**✓ Check:** "Copied!" appears for a second.

### Step 5.4 — Paste it somewhere safe

**Open the Notes app** (or wherever you saved the password earlier). Paste the URL there. Label it "Supabase URL".

**Your notes should now have two items:**
```
DATABASE PASSWORD: <the password>
SUPABASE URL: https://abcdefghij.supabase.co
```

### Step 5.5 — Find the anon key

Back on the Supabase API page, scroll down to **Project API keys**. You'll see two keys:

- **`anon` `public`** ← we want this one. A very long string starting with `eyJ...`.
- **`service_role` `secret`** ← **DO NOT COPY THIS ONE.** It's an admin key. We don't want it.

Next to the `anon` `public` key there's a copy button. **Click it.**

**✓ Check:** "Copied!" appears.

### Step 5.6 — Paste the anon key

Paste it into your notes. Your notes should now look like:

```
DATABASE PASSWORD: <the password>
SUPABASE URL: https://abcdefghij.supabase.co
SUPABASE ANON KEY: eyJhbGciOiJ...<a really long string>...XYZ
```

**Keep this tab/window open.** We'll come back in Part 6.

---

# PART 6 — Create the database tables

The database is empty right now. The app needs three tables (`profiles`, `clients`, `sessions`). We'll create them by running a pre-written SQL script.

### Step 6.1 — Open the SQL Editor

In Supabase, in the **left sidebar** (the main one, not Project Settings), find an icon that looks like **>_ SQL Editor**. Click it.

**✓ Check:** A page loads with "SQL Editor" at the top and a button **+ New query**.

### Step 6.2 — Click "+ New query"

Click it.

**✓ Check:** An empty text editor appears in the middle of the screen.

### Step 6.3 — Open Finder on your Mac

Go to your Mac (not the browser). Open **Finder** (click the smiley-face icon in your dock).

### Step 6.4 — Navigate to the SQL file

In Finder, press **⌘+Shift+G** (Go to Folder). A small box appears.

Paste this path:
```
~/OpenClaw/Website/Researchapp/supabase/migrations
```

Press **Enter**.

**✓ Check:** A Finder window opens showing one file: `20260510000000_init.sql`.

### Step 6.5 — Open the SQL file in TextEdit

**Right-click** on `20260510000000_init.sql` → **Open With** → **TextEdit**.

**✓ Check:** TextEdit opens and you see a wall of SQL code starting with something like `-- Research Lab initial schema`.

### Step 6.6 — Select all the text

Click anywhere inside the TextEdit window, then press **⌘+A**.

**✓ Check:** All the text is highlighted blue.

### Step 6.7 — Copy it

Press **⌘+C**.

### Step 6.8 — Paste it into Supabase SQL Editor

Go back to your browser, click into the empty SQL Editor box, press **⌘+V**.

**✓ Check:** The editor now shows the SQL code you copied. Lots of lines starting with `CREATE TABLE`, `ALTER TABLE`, etc.

### Step 6.9 — Run the SQL

In the **bottom-right corner** of the SQL Editor, there's a green **Run** button (it may also say "Run CTRL+ENTER"). Click it.

**✓ Check:** After a few seconds, you see a green message at the bottom: **"Success. No rows returned."**

**⚠ If you see red error text:**
- The most common error is selecting only part of the SQL. Press ⌘+A inside the editor and click Run again.
- If a specific table "already exists," that means you've run this before — it's safe to ignore.
- If you see anything else, copy the error text and ask for help.

### Step 6.10 — Confirm the tables were created

In the Supabase **left sidebar**, click the **Table Editor** icon (looks like a small spreadsheet, in the main sidebar near the top).

**✓ Check:** You see three tables in the list: `profiles`, `clients`, `sessions`.

Good — the database is ready.

---

# PART 7 — (Optional but recommended) Turn off email confirmation

By default Supabase emails you a confirmation link when you sign up. For local testing this is annoying because the emails sometimes go to spam. Let's turn it off for now.

### Step 7.1 — Open Authentication settings

In the left sidebar, click the **lock icon** (Authentication).

**✓ Check:** A page loads with options like "Users", "Policies", "Providers"…

### Step 7.2 — Click "Providers"

Click **Providers** in the sub-sidebar.

**✓ Check:** A list of sign-in methods appears (Email, Phone, Google, GitHub, …).

### Step 7.3 — Click "Email"

Click on the **Email** row.

**✓ Check:** The Email panel expands with several toggles.

### Step 7.4 — Turn off "Confirm email"

Find the **Confirm email** toggle. Click it so it goes from blue/on to grey/off.

### Step 7.5 — Click Save

Scroll down. Click the **Save** button.

**✓ Check:** A confirmation appears, like "Email provider updated".

---

# PART 8 — Tell the app where the database is

Now we put the two keys we copied into a file the app reads.

### Step 8.1 — Go to your Terminal

Click on the Terminal window (the one from Part 1).

### Step 8.2 — Navigate to the Researchapp folder

Type this and press **Enter**:

```
cd ~/OpenClaw/Website/Researchapp
```

**✓ Check:** The prompt now ends with `Researchapp %` (or `Researchapp $`).

**⚠ If you see "No such file or directory":** The folder isn't where I think it is. Type `pwd` to see where you are, then we'll figure it out together.

### Step 8.3 — Create the env file

Type this and press **Enter**:

```
cp .env.local.example .env.local
```

**✓ Check:** Nothing visible happens — that's normal. The command succeeded silently.

(It just made a copy of the example file with a new name.)

### Step 8.4 — Open the new file for editing

Type this and press **Enter**:

```
open -a TextEdit .env.local
```

**✓ Check:** TextEdit opens showing:

```
# Copy this file to .env.local and fill in your Supabase project values.
# Find these in your Supabase dashboard → Project Settings → API.

NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

### Step 8.5 — Make sure TextEdit is in "plain text" mode

This is important. Look at the top menu: **Format → Make Plain Text**. If the menu item says **Make Rich Text**, you're already in plain text — good. If it says **Make Plain Text**, click it.

(Rich text would add formatting that breaks the file. Plain text = just the letters.)

### Step 8.6 — Replace the URL

Find this line:
```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
```

Double-click `https://YOUR-PROJECT-REF.supabase.co` to select it, then paste your **Supabase URL** from your notes (it's the `https://abcdefghij.supabase.co` value).

**✓ Check:** The line now looks like:
```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghij.supabase.co
```
(With **no spaces** around the `=`. No quotes around the URL.)

### Step 8.7 — Replace the anon key

Find this line:
```
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

Double-click `YOUR-ANON-KEY` (or select it by hand) and paste your **anon key** from your notes (the long `eyJ...` string).

**✓ Check:** The line now looks like:
```
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...VeryLongString...XYZ
```

### Step 8.8 — Save and close

Press **⌘+S** to save. Then **⌘+W** to close.

**⚠ If a "Save As" dialog appears:** TextEdit thinks this is a new file. In the dialog, make sure:
- **File Format**: Unicode (UTF-8)
- **"If no extension is provided, use .txt"**: UNCHECK this
- Click **Use ".env.local"** when prompted about the dot prefix.

---

# PART 9 — Install the app's dependencies

The app uses about 400 small library packages. We download them all at once with one command.

### Step 9.1 — Make sure you're still in Researchapp

In Terminal, type and press Enter:

```
pwd
```

**✓ Check:** The output ends with `/OpenClaw/Website/Researchapp`.

**⚠ If not:** type `cd ~/OpenClaw/Website/Researchapp` and press Enter.

### Step 9.2 — Run npm install

Type this and press **Enter**:

```
npm install
```

**✓ Check:** Lots of text scrolls past. You'll see lines like `added 376 packages`. **This takes 1–3 minutes.** It's normal.

You will probably see **yellow** lines starting with `npm warn` — **ignore them**. Warnings are not errors.

You'll know it's finished when the prompt comes back (a fresh `Researchapp %` line at the bottom).

**⚠ If you see red `npm error` text and the prompt comes back without finishing:** Something genuinely failed. Copy the **first** red error line and ask for help.

---

# PART 10 — Run the app

### Step 10.1 — Start the dev server

Type this and press **Enter**:

```
npm run dev
```

**✓ Check:** After 5–15 seconds you see something like:

```
   ▲ Next.js 14.2.13
   - Local:        http://localhost:3000
   - Environments: .env.local

 ✓ Ready in 2.3s
```

**The Terminal will stay "busy" — that's correct.** It's running the app and watching for changes. Don't close this Terminal window or the app will stop.

**⚠ If you see `Error: Port 3000 is already in use`:** Something else is using that port. Press **Ctrl+C** in this Terminal, then try `npm run dev -- -p 3001` instead and use `http://localhost:3001` in Part 10.2.

### Step 10.2 — Open the app

In your browser, go to <http://localhost:3000>.

**✓ Check:** You're redirected to a **Sign up** page.

**⚠ If you see "This site can't be reached":** The app didn't start. Check the Terminal for red error text.

### Step 10.3 — Sign up

Enter an email (any — even fake-looking emails like `me@test.com` work because we turned off email confirmation in Part 7) and a password (any).

Click **Sign up**.

**✓ Check:** You're logged in and taken to a page with a list of test types (SUS, Five-second test, Preference test).

🎉 **It works.** You can:
- Click a test tile to run a test.
- Click "Clients" in the top bar to add your first client.
- Click your email (top right) to sign out.

---

# PART 11 — How to stop and restart the app (everyday use)

### To stop it

Go to the Terminal where `npm run dev` is still running. Press **Ctrl+C** (that's the **Control** key, not Command).

**✓ Check:** The prompt comes back. The browser will say "This site can't be reached" if you refresh — that's correct, the app stopped.

You can close the Terminal now if you want.

### To start it again any other day

1. Open Terminal.
2. Type:
   ```
   cd ~/OpenClaw/Website/Researchapp
   npm run dev
   ```
3. Open <http://localhost:3000>.

That's it. Two commands forever after.

---

# PART 12 — Common errors (read this if you get stuck)

| What you see | What it means | Fix |
|---|---|---|
| `command not found: npm` | Node.js didn't install | Quit Terminal, reopen, try again. Or redo Part 2. |
| `Error: Invalid Supabase URL` | Typo in `.env.local` | Reopen `.env.local` (`open -a TextEdit .env.local`), check the URL has no spaces, no quotes, and starts with `https://`. |
| `Failed to fetch` after logging in | Anon key wrong | Reopen `.env.local`, check the anon key — must be the **anon public** one, not service_role. |
| Login spins forever | Email confirmation is on | Either redo Part 7 to turn it off, or check your inbox/spam for the confirmation email. |
| `Port 3000 is already in use` | Another `npm run dev` is still running | Find that Terminal and press Ctrl+C. Or use a different port: `npm run dev -- -p 3001`. |
| Pages 404 / no tests show up | Database tables missing | Redo Part 6 — the SQL probably didn't run all the way through. |
| `Module not found` | Dependencies out of sync | Run `npm install` again. |
| Random other error | Read the **first** red line in the Terminal. Search it online or ask. The rest of the red text is usually noise. |

---

# PART 13 — Optional: put it on the internet

Once it works locally and you want to share with someone:

1. Sign up at <https://vercel.com> with GitHub (free).
2. Push your Researchapp folder to a GitHub repo (ask me to walk through this when you're ready).
3. On Vercel, click **Add New → Project**, pick your repo.
4. Add the **same two environment variables** from `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click **Deploy**.

A public URL like `research-lab-yourname.vercel.app` appears in ~1 minute. It uses the **same** Supabase database as your laptop, so test runs sync across both.

---

# PART 14 — Glossary (when terms come up)

| Term | What it means here |
|---|---|
| **Terminal** | The black-window app where you type commands. |
| **Prompt** | The `%` or `$` symbol where you type. Means it's waiting for your command. |
| **Press Enter** | Submit what you typed. |
| **Node.js** | The engine that runs JavaScript on your laptop. Needed once, then forgotten. |
| **npm** | The installer that comes with Node. Downloads code the app depends on. |
| **Supabase** | The cloud database service. Free tier is fine. |
| **`.env.local`** | A small text file holding your Supabase keys. The app reads it on startup. |
| **localhost** | Your own laptop, accessed by name. `localhost:3000` = "the app running on this computer, port 3000". |
| **port** | A number that identifies which running program a connection is for. The dev server uses 3000 by default. |
| **anon key** | The public-facing Supabase key. Safe to ship in client code. Database rules (RLS) provide the real security. |
| **service_role key** | The admin Supabase key. **Never** put this in `.env.local` for a client app. We don't touch it. |
| **RLS** | Row-Level Security. Database rules that make sure each logged-in user only sees their own data. Already set up. |
| **migration** | A SQL script that creates or changes database tables. We ran one in Part 6. |
| **dev server** | The local web server `npm run dev` starts. Different from a "production" server; auto-reloads when you change files. |
| **Ctrl+C** | In a Terminal, this means "stop the current running command." Different from ⌘+C (copy). |

---

That's everything. Take it slow. There's no time pressure. You can stop and resume at any step — the only "live" state is the Supabase project (it stays in the cloud) and the Terminal session (which you can always reopen).

If you get stuck at any specific step, tell me **which Part and which Step number** and exactly what you see on screen, and we'll unstick it.
