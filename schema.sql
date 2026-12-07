


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE OR REPLACE FUNCTION "public"."update_updated_at_column"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_updated_at_column"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."abstracts" (
    "id" integer NOT NULL,
    "user_id" "uuid" NOT NULL,
    "titre" "text" NOT NULL,
    "auteurs" "text" DEFAULT ''::"text",
    "email" "text" NOT NULL,
    "resume" "text" NOT NULL,
    "mots_cles" "text" NOT NULL,
    "status" "text" DEFAULT 'en_attente'::"text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "coauthors" "jsonb" DEFAULT '[]'::"jsonb"
);


ALTER TABLE "public"."abstracts" OWNER TO "postgres";


COMMENT ON COLUMN "public"."abstracts"."coauthors" IS 'Array of co-authors with structure: [{name: string, email: string, affiliation: string}]';



CREATE SEQUENCE IF NOT EXISTS "public"."abstracts_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."abstracts_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."abstracts_id_seq" OWNED BY "public"."abstracts"."id";



CREATE TABLE IF NOT EXISTS "public"."admin_config" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "date_limite_resumes" "date",
    "date_limite_inscription" "date",
    "date_debut_colloque" "date",
    "date_fin_colloque" "date",
    "lieu" character varying(255),
    "theme" character varying(500),
    "updated_at" timestamp without time zone DEFAULT "now"()
);


ALTER TABLE "public"."admin_config" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."content" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "type" "text" NOT NULL,
    "data" "jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."content" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."email_verifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "email" "text" NOT NULL,
    "confirmation_token" "text" NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."email_verifications" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."full_papers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "abstract_id" integer NOT NULL,
    "user_id" "uuid" NOT NULL,
    "titre" character varying(500) NOT NULL,
    "fichier_url" "text" NOT NULL,
    "date_soumission" timestamp without time zone DEFAULT "now"(),
    "updated_at" timestamp without time zone DEFAULT "now"(),
    "coauthors" "jsonb" DEFAULT '[]'::"jsonb",
    "status" "text" DEFAULT 'en_attente'::"text",
    "auteur" "text"
);


ALTER TABLE "public"."full_papers" OWNER TO "postgres";


COMMENT ON COLUMN "public"."full_papers"."coauthors" IS 'Array of co-authors with structure: [{name: string, email: string, affiliation: string}]';



CREATE TABLE IF NOT EXISTS "public"."payments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "registration_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "montant" numeric(10,2) NOT NULL,
    "preuve_paiement_url" character varying(500),
    "type_preuve" character varying(100),
    "statut" character varying(50) DEFAULT 'en_attente'::character varying,
    "updated_at" timestamp without time zone DEFAULT "now"(),
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."payments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."registrations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "type_participation" character varying(100),
    "montant" numeric(10,2),
    "date_inscription" timestamp without time zone DEFAULT "now"(),
    "date_paiement" timestamp without time zone,
    "updated_at" timestamp without time zone DEFAULT "now"(),
    "statut" character varying(50) DEFAULT 'en_attente'::character varying,
    "resume_accepte" boolean DEFAULT false,
    "nombre_accompagnateurs_adulte" integer DEFAULT 0,
    "nombre_accompagnateurs_enf" integer,
    "room_type" "text"
);


ALTER TABLE "public"."registrations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."users" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "nom" character varying(255) NOT NULL,
    "prenom" character varying(255) NOT NULL,
    "email" character varying(255) NOT NULL,
    "password" character varying(255) NOT NULL,
    "institution" character varying(255),
    "titre" character varying(100),
    "telephone" character varying(20),
    "role" character varying(50) DEFAULT 'participant'::character varying,
    "date_creation" timestamp without time zone DEFAULT "now"(),
    "updated_at" timestamp without time zone DEFAULT "now"(),
    "email_verified" boolean DEFAULT false,
    "pays" "text"
);


ALTER TABLE "public"."users" OWNER TO "postgres";


ALTER TABLE ONLY "public"."abstracts" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."abstracts_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."abstracts"
    ADD CONSTRAINT "abstracts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."admin_config"
    ADD CONSTRAINT "admin_config_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."content"
    ADD CONSTRAINT "content_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."content"
    ADD CONSTRAINT "content_type_key" UNIQUE ("type");



ALTER TABLE ONLY "public"."email_verifications"
    ADD CONSTRAINT "email_verifications_confirmation_token_key" UNIQUE ("confirmation_token");



ALTER TABLE ONLY "public"."email_verifications"
    ADD CONSTRAINT "email_verifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."full_papers"
    ADD CONSTRAINT "full_papers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."registrations"
    ADD CONSTRAINT "registrations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");



CREATE INDEX "idx_abstracts_coauthors" ON "public"."abstracts" USING "gin" ("coauthors");



CREATE INDEX "idx_email_verifications_token" ON "public"."email_verifications" USING "btree" ("confirmation_token");



CREATE INDEX "idx_email_verifications_user" ON "public"."email_verifications" USING "btree" ("user_id");



CREATE INDEX "idx_full_papers_abstract_id" ON "public"."full_papers" USING "btree" ("abstract_id");



CREATE INDEX "idx_full_papers_user_id" ON "public"."full_papers" USING "btree" ("user_id");



CREATE INDEX "idx_payments_registration" ON "public"."payments" USING "btree" ("registration_id");



CREATE INDEX "idx_payments_registration_id" ON "public"."payments" USING "btree" ("registration_id");



CREATE INDEX "idx_payments_statut" ON "public"."payments" USING "btree" ("statut");



CREATE INDEX "idx_payments_user" ON "public"."payments" USING "btree" ("user_id");



CREATE INDEX "idx_payments_user_id" ON "public"."payments" USING "btree" ("user_id");



CREATE INDEX "idx_registrations_statut" ON "public"."registrations" USING "btree" ("statut");



CREATE INDEX "idx_registrations_user_id" ON "public"."registrations" USING "btree" ("user_id");



CREATE INDEX "idx_users_email" ON "public"."users" USING "btree" ("email");



CREATE INDEX "idx_users_role" ON "public"."users" USING "btree" ("role");



CREATE OR REPLACE TRIGGER "update_abstracts_updated_at" BEFORE UPDATE ON "public"."abstracts" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



ALTER TABLE ONLY "public"."email_verifications"
    ADD CONSTRAINT "email_verifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."full_papers"
    ADD CONSTRAINT "full_papers_abstract_id_fkey" FOREIGN KEY ("abstract_id") REFERENCES "public"."abstracts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."full_papers"
    ADD CONSTRAINT "full_papers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_registration_id_fkey" FOREIGN KEY ("registration_id") REFERENCES "public"."registrations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."registrations"
    ADD CONSTRAINT "registrations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



CREATE POLICY "Admin can read all papers" ON "public"."full_papers" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Users can delete their own abstracts" ON "public"."abstracts" FOR DELETE USING ((("auth"."uid"() = "user_id") OR ("status" <> 'accepte'::"text")));





ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";






















































































































































GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "service_role";


















GRANT ALL ON TABLE "public"."abstracts" TO "anon";
GRANT ALL ON TABLE "public"."abstracts" TO "authenticated";
GRANT ALL ON TABLE "public"."abstracts" TO "service_role";



GRANT ALL ON SEQUENCE "public"."abstracts_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."abstracts_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."abstracts_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."admin_config" TO "anon";
GRANT ALL ON TABLE "public"."admin_config" TO "authenticated";
GRANT ALL ON TABLE "public"."admin_config" TO "service_role";



GRANT ALL ON TABLE "public"."content" TO "anon";
GRANT ALL ON TABLE "public"."content" TO "authenticated";
GRANT ALL ON TABLE "public"."content" TO "service_role";



GRANT ALL ON TABLE "public"."email_verifications" TO "anon";
GRANT ALL ON TABLE "public"."email_verifications" TO "authenticated";
GRANT ALL ON TABLE "public"."email_verifications" TO "service_role";



GRANT ALL ON TABLE "public"."full_papers" TO "anon";
GRANT ALL ON TABLE "public"."full_papers" TO "authenticated";
GRANT ALL ON TABLE "public"."full_papers" TO "service_role";



GRANT ALL ON TABLE "public"."payments" TO "anon";
GRANT ALL ON TABLE "public"."payments" TO "authenticated";
GRANT ALL ON TABLE "public"."payments" TO "service_role";



GRANT ALL ON TABLE "public"."registrations" TO "anon";
GRANT ALL ON TABLE "public"."registrations" TO "authenticated";
GRANT ALL ON TABLE "public"."registrations" TO "service_role";



GRANT ALL ON TABLE "public"."users" TO "anon";
GRANT ALL ON TABLE "public"."users" TO "authenticated";
GRANT ALL ON TABLE "public"."users" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";































