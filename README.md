# Light plot

A simple theatre lighting plot editor that runs in any browser. It saves to the computer as you work. When someone signs in, it also saves to their account, so their latest plot opens on any computer they use.

The site has four files:

| File | What it is |
| --- | --- |
| `index.html` | The whole app |
| `config.js` | Your Supabase settings (you fill this in) |
| `supabase.sql` | Database setup you run once in Supabase |
| `README.md` | This guide |

Setup takes about 15 minutes. You need a free GitHub account and a free Supabase account.

---

## 1. Create the Supabase project (sign-in and saving)

1. Go to <https://supabase.com>, sign up, and click **New project**. Pick any name and region, and save the database password somewhere safe. (The site never uses that password.)
2. When the project is ready, open **SQL Editor** › **New query**. Paste in everything from `supabase.sql`, then click **Run**. You should see "Success. No rows returned."
3. Open **Project Settings** › **Data API** and copy the **Project URL**. Then open **Project Settings** › **API Keys** and copy the **anon public** key.
4. Paste both into `config.js`:

   ```js
   supabaseUrl: 'https://abcdefgh.supabase.co',
   supabaseAnonKey: 'eyJhbGciOi...',
   ```

   The anon key is designed to be public. The rules from `supabase.sql` keep each person's plots private.

## 2. Put the site on GitHub Pages

1. On <https://github.com>, click **New repository**. Name it something like `light-plot`, make it **Public**, and click **Create repository**.
2. Click **uploading an existing file**, drag in all four files, and click **Commit changes**.
3. Open the repository's **Settings** › **Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, the branch to **main**, and the folder to **/ (root)**. Click **Save**.
4. After a minute or two, the page shows your address, for example `https://yourname.github.io/light-plot/`.

## 3. Tell Supabase your site's address

Sign-in links only work if Supabase knows where to send people back to.

1. In Supabase, open **Authentication** › **URL Configuration**.
2. Set **Site URL** to your Pages address, for example `https://yourname.github.io/light-plot/`.
3. Under **Redirect URLs**, click **Add URL** and add the same address followed by `**`, for example `https://yourname.github.io/light-plot/**`.

Now open the site, click **Sign in**, enter an email address, and click the link that arrives.

---

## Good to know

**Sign-in emails are limited.** Supabase's built-in email service only sends a few sign-in emails per hour for the whole project. That's fine for one or two people. For a class, do one of these:

- **Use Google sign-in.** This works well if your school uses Google accounts. In Supabase, open **Authentication** › **Sign In / Providers** › **Google** and follow its steps to create a Google client ID. Then set `google: true` in `config.js`.
- **Connect your own email service.** In Supabase, open **Authentication** › **Emails** › **SMTP Settings**. You can use your school's email server or a service such as Resend.

**School-only accounts.** Set `allowedDomain: 'yourschool.org'` in `config.js`, then run the optional lines at the bottom of `supabase.sql` with your domain filled in. The `config.js` setting only checks addresses in the browser. The database rule is what actually enforces it.

**Shared computers.** People should use **Sign out and remove plots from this computer** when they finish. Their plots stay safe in their account.

**How saving works**

- Every change saves to the browser straight away, so reloading never loses work.
- A few seconds after each change, it also saves to the person's account.
- Work done offline uploads when the computer reconnects.
- If you sign in on a new computer, it opens your most recent plot.
- If a plot was changed on another computer, it offers to load the newer copy.
- Click the **Saved** pill at the top to see earlier versions of a plot from the last few hours.

**Moving plots from the Claude version.** In the Claude version, use **Export** › **Plot file**. Then open this site, go to **Plots** › **Open a file…**, and pick the file you saved.

**Updating the site.** Replace `index.html` in the repository. GitHub Pages republishes within a minute or two. Saved plots aren't affected.
