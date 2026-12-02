-- Gallery photos become an image row at the end of the body (photos live inside the text now).
UPDATE "entry" SET "body" = rtrim("body") || E'\n\n' || array_to_string(ARRAY(SELECT '![](/media/' || g || ')' FROM unnest("gallery") AS g), E'\n') || E'\n' WHERE cardinality("gallery") > 0;--> statement-breakpoint
ALTER TABLE "entry" DROP COLUMN "gallery";
