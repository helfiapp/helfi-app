-- Independent of the existing transactional email templates and delivery ledger.
CREATE TABLE IF NOT EXISTS "HelfiStudio" (
  id text PRIMARY KEY, kind text NOT NULL, state text NOT NULL DEFAULT 'Draft',
  revision integer NOT NULL DEFAULT 1, data jsonb NOT NULL,
  updated timestamptz NOT NULL DEFAULT now(), editor text NOT NULL
);
CREATE TABLE IF NOT EXISTS "HelfiStudioHistory" (
  id bigserial PRIMARY KEY, item text NOT NULL REFERENCES "HelfiStudio"(id),
  revision integer NOT NULL, action text NOT NULL, actor text NOT NULL, at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (item, revision)
);
CREATE TABLE IF NOT EXISTS "HelfiStudioJob" (
  item text NOT NULL REFERENCES "HelfiStudio"(id),
  address text NOT NULL, member text REFERENCES "User"(id) ON DELETE CASCADE,
  round integer NOT NULL DEFAULT 0, due timestamptz NOT NULL,
  state text NOT NULL DEFAULT 'Queued', claimed timestamptz,
  message uuid REFERENCES "HelfiCampaignMessage"(id) ON DELETE CASCADE,
  PRIMARY KEY(item, address, round)
);
CREATE INDEX IF NOT EXISTS helfi_studio_due ON "HelfiStudioJob" (state, due);
CREATE INDEX IF NOT EXISTS helfi_studio_member ON "HelfiStudioJob" (member);
CREATE TABLE IF NOT EXISTS "HelfiStudioImage" (
  id uuid PRIMARY KEY, mime text NOT NULL, bytes bytea NOT NULL, created timestamptz NOT NULL DEFAULT now()
);
INSERT INTO "HelfiStudio" (id,kind,state,data,editor)
VALUES ('first-week','automation','Draft','{"name":"First week","mapping":{"starting":"starting","setup":"setup","once":"once","regular":"regular","paying":"paying"}}'::jsonb,'Helfi')
ON CONFLICT DO NOTHING;
