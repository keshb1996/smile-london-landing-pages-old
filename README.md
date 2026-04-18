# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/dcdb03a0-2fe7-4b87-a7a3-791e74b0ff31

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/dcdb03a0-2fe7-4b87-a7a3-791e74b0ff31) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## CRM (`/crm`)

A custom CRM interface backed by Airtable lives at `/crm`. It is gated behind Supabase Auth and proxies all Airtable traffic through a Supabase Edge Function so the Airtable PAT never ships to the browser.

### One-time setup

1. **Airtable base** — create a table with these fields (single-select option labels matter):
   - `Full Name` (single line text)
   - `Email` (email)
   - `Phone` (phone)
   - `Treatment Type` (single select: `Invisalign`, `All-on-4`, `Whitening`, `Other`)
   - `Lead Source` (single select: `Organic`, `Paid`, `Referral`, `Direct`)
   - `Page Path` (single line text)
   - `Notes` (long text)
   - `Status` (single select: `New`, `Contacted`, `Booked`, `Won`, `Lost`)
   - `Created` (created time)
2. **Supabase user** — in the Supabase dashboard, `Auth → Users → Add user`. Use that email/password to log in at `/crm`.
3. **Edge function secrets**:
   ```sh
   supabase secrets set \
     AIRTABLE_PAT=pat_xxx \
     AIRTABLE_BASE_ID=appXXXXXXXXXXXXXX \
     AIRTABLE_TABLE_NAME=Leads
   ```
4. **Deploy the function**:
   ```sh
   supabase functions deploy airtable-crm
   ```

### Using it

Visit `/crm`, sign in, then create / edit / filter / delete leads. Mutations call the Edge Function, which verifies the Supabase JWT before touching Airtable.

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/dcdb03a0-2fe7-4b87-a7a3-791e74b0ff31) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
