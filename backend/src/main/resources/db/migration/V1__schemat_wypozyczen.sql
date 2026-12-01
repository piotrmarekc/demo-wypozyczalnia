-- Niezmiennik #1: ten sam egzemplarz nie może mieć dwóch aktywnych wypożyczeń
-- o nakładających się terminach. Zakresy są półotwarte [start_date, end_date).
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- "user" jest słowem zastrzeżonym w PostgreSQL.
CREATE TABLE app_user (
    id   bigserial PRIMARY KEY,
    name text NOT NULL UNIQUE
);

CREATE TABLE equipment (
    id       bigserial PRIMARY KEY,
    name     text NOT NULL,
    category text NOT NULL
);

CREATE TABLE loan (
    id           bigserial PRIMARY KEY,
    equipment_id bigint NOT NULL REFERENCES equipment (id),
    user_id      bigint NOT NULL REFERENCES app_user (id),
    start_date   date NOT NULL,
    end_date     date NOT NULL,
    returned_at  timestamptz NULL,
    CONSTRAINT loan_dates_order CHECK (end_date > start_date),
    CONSTRAINT loan_max_14_days CHECK (end_date - start_date <= 14),
    CONSTRAINT loan_no_overlap EXCLUDE USING gist (
        equipment_id WITH =,
        daterange(start_date, end_date, '[)') WITH &&
    ) WHERE (returned_at IS NULL)
);
