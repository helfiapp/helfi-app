-- Apply once before enabling the dedicated SES configuration. No existing tables change.
CREATE TABLE IF NOT EXISTS "HelfiCampaignMessage" (
  id uuid PRIMARY KEY,
  "userId" text REFERENCES "User"(id) ON DELETE CASCADE,
  recipient text NOT NULL,
  subject text NOT NULL,
  campaign text NOT NULL,
  "startedAt" timestamptz NOT NULL DEFAULT now(),
  receipt text UNIQUE,
  failed boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS helfi_campaign_time ON "HelfiCampaignMessage" ("startedAt" DESC, id);
CREATE INDEX IF NOT EXISTS helfi_campaign_user ON "HelfiCampaignMessage" ("userId");
CREATE TABLE IF NOT EXISTS "HelfiCampaignEvent" (
  id text PRIMARY KEY,
  message uuid NOT NULL REFERENCES "HelfiCampaignMessage"(id) ON DELETE CASCADE,
  kind text NOT NULL,
  at timestamptz NOT NULL,
  label text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS helfi_campaign_events ON "HelfiCampaignEvent" (message, at);
CREATE TABLE IF NOT EXISTS "HelfiCampaignStop" (
  address text PRIMARY KEY,
  reason text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
