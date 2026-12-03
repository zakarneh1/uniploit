BEGIN;
ALTER TABLE users ADD COLUMN IF NOT EXISTS gpa_scale numeric(2,1) DEFAULT 4.0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS semester_start text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS semester_end text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT now();
ALTER TABLE semesters ADD COLUMN IF NOT EXISTS start_date date;
ALTER TABLE semesters ADD COLUMN IF NOT EXISTS end_date date;
ALTER TABLE semesters ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT now();
ALTER TABLE courses ADD COLUMN IF NOT EXISTS name text;
UPDATE courses SET name=title WHERE name IS NULL;
ALTER TABLE courses ALTER COLUMN title SET DEFAULT '';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS instructor text;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS color varchar(7) DEFAULT '#3b82f6';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS final_letter_grade varchar(5);
ALTER TABLE courses ADD COLUMN IF NOT EXISTS final_grade_confirmed boolean DEFAULT false;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT now();
ALTER TABLE grades ADD COLUMN IF NOT EXISTS entry_type text DEFAULT 'numeric';
ALTER TABLE grades ADD COLUMN IF NOT EXISTS score numeric;
ALTER TABLE grades ADD COLUMN IF NOT EXISTS max_score numeric;
ALTER TABLE grades ADD COLUMN IF NOT EXISTS letter_grade varchar(5);
ALTER TABLE grades ADD COLUMN IF NOT EXISTS weight numeric DEFAULT 0;
ALTER TABLE grades ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT now();
CREATE TABLE IF NOT EXISTS study_sessions (
 id serial PRIMARY KEY, user_id integer REFERENCES users(id) ON DELETE CASCADE,
 course_id integer REFERENCES courses(id) ON DELETE CASCADE,
 title text NOT NULL, topic text, duration integer NOT NULL,
 priority text DEFAULT 'medium', date date NOT NULL,
 completed boolean DEFAULT false, notes text,
 created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_study_sessions_user_id ON study_sessions(user_id);
INSERT INTO assessment_weights(course_id,name,weight)
 SELECT w.course_id,w.name,w.weight FROM weights w
 WHERE NOT EXISTS (SELECT 1 FROM assessment_weights a WHERE a.course_id=w.course_id AND a.name=w.name);
COMMIT;
