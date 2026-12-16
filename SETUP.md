# Setting up your own copy

Light plot is a static site. It needs GitHub Pages to host it and a free [Supabase](https://supabase.com) project for sign-in and saved plots.

| File | What it is |
| --- | --- |
| `index.html` | The whole app |
| `config.js` | Your Supabase project URL and public key |
| `supabase.sql` | Database setup you run once |

## 1. Supabase

1. Create a project at <https://supabase.com>.
2. In **SQL Editor** › **New query**, paste everything from `supabase.sql` and click **Run**. The script doesn't delete anything, and it's safe to run again.
3. Copy these two values into `config.js`:
   - **Project Settings** › **Data API** › **Project URL**. Use only the part ending in `.supabase.co`.
   - **Project Settings** › **API Keys** › the **publishable** (or **anon**) key.

   Only ever use the publishable or anon key. It's designed to be public, and the database rules keep each person's plots private. Never put the **secret** or **service_role** key in this site or anywhere public.

## 2. GitHub Pages

1. Create a public repository and upload `index.html`, `config.js`, `supabase.sql`, `README.md` and `SETUP.md`.
2. Open **Settings** › **Pages**. Set **Deploy from a branch**, branch **main**, folder **/ (root)**, and click **Save**.

## 3. Tell Supabase the site's address

In **Authentication** › **URL Configuration**:

- set **Site URL** to your Pages address, for example `https://yourname.github.io/light-plot/`;
- add a **Redirect URL** of the same address followed by `**`.

## Options

- **More sign-in emails.** Supabase's built-in email only sends a few sign-in links per hour for the whole project. For a class, either turn on Google sign-in (**Authentication** › **Sign In / Providers** › **Google**, then set `google: true` in `config.js`), or connect your own email service under **Authentication** › **Emails** › **SMTP Settings**.
- **School accounts only.** Set `allowedDomain` in `config.js`, then run the optional lines at the bottom of `supabase.sql` with your domain filled in. The database rule is what actually enforces this.
- **Updating the site.** Replace `index.html` in the repository. Saved plots aren't affected.
