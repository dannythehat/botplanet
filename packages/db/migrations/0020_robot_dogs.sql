-- Robot dogs — category, four products, offers and a toy-vs-kit matcher.
--
-- Apply with wrangler from apps/web, after this file is on main and before
-- expecting the new URLs to return 200. The Worker deploy does not apply D1
-- migrations by itself. Statements are guarded so a second run is a no-op.
--
--   npx wrangler d1 execute botplanet-db --remote --file=../../packages/db/migrations/0020_robot_dogs.sql
--
-- ASINs, read 1 December 2026 from the DataForSEO Merchant API. Do not swap:
--   Ruko 18011            B0FLXCXPHD   not B0F4R2DNFF
--   Contixo R3 Pink       B08JJG6K85
--   Bittle X V2 lite      B0FV4Z5XT5   not alloy B0FNT2CXFR, not construction B0FV4ZSD7V
--   MechDog Standard Kit  B0D9VYRS97   not Pro B0F32PHYF8
--
-- Prices in specs_json are Amazon-reported on that date. offers.base_price_minor
-- is the same figure stored as snapshot/indicative so the freshness gate does
-- not publish it.

INSERT INTO categories (id, slug, name)
SELECT 'cat-robot-dogs', 'robot-dogs', 'Robot Dogs'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE id = 'cat-robot-dogs');

INSERT INTO brands (id, slug, name, notes)
SELECT 'brand-ruko', 'ruko', 'Ruko', 'Brand string taken from the Amazon title of B0FLXCXPHD on 1 December 2026, not from a transcribed Brand field.'
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE id = 'brand-ruko');

INSERT INTO brands (id, slug, name, notes)
SELECT 'brand-contixo', 'contixo', 'Contixo', 'Brand string taken from the Amazon title of B08JJG6K85, the Pink listing, on 1 December 2026.'
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE id = 'brand-contixo');

INSERT INTO brands (id, slug, name, notes)
SELECT 'brand-petoi', 'petoi', 'Petoi', 'Brand string taken from the Amazon title of B0FV4Z5XT5 on 1 December 2026.'
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE id = 'brand-petoi');

INSERT INTO brands (id, slug, name, notes)
SELECT 'brand-mechdog', 'mechdog', 'MechDog', 'Name from the listing title of B0D9VYRS97. That title does not print Hiwonder. An earlier note said the brand field may read LewanSoul. The field was not transcribed on this read.'
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE id = 'brand-mechdog');

INSERT INTO products (
  id, slug, brand_id, category_id, product_class, name, model,
  environments, cleans, power_type, price_tier, status, specs_json
)
SELECT
  'prod-ruko-18011',
  'ruko-18011',
  'brand-ruko',
  'cat-robot-dogs',
  'robot_dog_toy',
  'Ruko 18011',
  '18011',
  '[]',
  '["remote_control"]',
  'cordless',
  'budget',
  'published',
  '{"asin":"B0FLXCXPHD","siblingDoNotUse":"B0F4R2DNFF","amazonReportedPrice":"$56.52","amazonReportedRating":"4.5 from 427","readOn":"2026-12-01","evidence":"Researched"}'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE id = 'prod-ruko-18011');

INSERT INTO products (
  id, slug, brand_id, category_id, product_class, name, model,
  environments, cleans, power_type, price_tier, status, specs_json
)
SELECT
  'prod-contixo-r3',
  'contixo-r3',
  'brand-contixo',
  'cat-robot-dogs',
  'robot_dog_toy',
  'Contixo R3 (Pink)',
  'R3 Pink',
  '[]',
  '["remote_control"]',
  'cordless',
  'budget',
  'published',
  '{"asin":"B08JJG6K85","colour":"Pink","amazonReportedPrice":"$27.99","amazonReportedRating":"4.5 from 360","readOn":"2026-12-01","evidence":"Researched"}'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE id = 'prod-contixo-r3');

INSERT INTO products (
  id, slug, brand_id, category_id, product_class, name, model,
  environments, cleans, power_type, price_tier, status, specs_json
)
SELECT
  'prod-petoi-bittle-x-v2',
  'petoi-bittle-x-v2',
  'brand-petoi',
  'cat-robot-dogs',
  'programmable_quadruped',
  'Petoi Bittle X V2 (pre-assembled, lite servos)',
  'Bittle X V2 pre-assembled lite servos',
  '[]',
  '["open_source"]',
  'cordless',
  'premium',
  'published',
  '{"asin":"B0FV4Z5XT5","doNotUse":["B0FNT2CXFR","B0FV4ZSD7V","B08T8XN3MF"],"amazonReportedPrice":"$339","amazonReportedRating":"4.1 from 47","readOn":"2026-12-01","evidence":"Researched"}'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE id = 'prod-petoi-bittle-x-v2');

INSERT INTO products (
  id, slug, brand_id, category_id, product_class, name, model,
  environments, cleans, power_type, price_tier, status, specs_json
)
SELECT
  'prod-mechdog-standard',
  'mechdog-standard',
  'brand-mechdog',
  'cat-robot-dogs',
  'programmable_quadruped',
  'MechDog Standard Kit',
  'Standard Kit',
  '[]',
  '["open_source"]',
  'cordless',
  'premium',
  'published',
  '{"asin":"B0D9VYRS97","doNotUse":"B0F32PHYF8","amazonReportedPrice":"$299.99","amazonReportedRating":"3.8 from 15","readOn":"2026-12-01","evidence":"Researched"}'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE id = 'prod-mechdog-standard');

INSERT INTO offers (
  id, product_id, retailer_id, market_id, affiliate_program_id, currency_code,
  base_price_minor, stock_status, redirect_key, source, freshness_class,
  confidence, price_verification, offer_status
)
SELECT 'off-ruko-18011-amazon', 'prod-ruko-18011', 'ret-amazon', 'us', 'ap-amazon-us', 'USD', 5652, 'unknown', 'dog-ruko-18011-amazon', 'manual', 'indicative', 'low', 'snapshot', 'active'
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE id = 'off-ruko-18011-amazon');

INSERT INTO offers (
  id, product_id, retailer_id, market_id, affiliate_program_id, currency_code,
  base_price_minor, stock_status, redirect_key, source, freshness_class,
  confidence, price_verification, offer_status
)
SELECT 'off-contixo-r3-amazon', 'prod-contixo-r3', 'ret-amazon', 'us', 'ap-amazon-us', 'USD', 2799, 'unknown', 'dog-contixo-r3-pink-amazon', 'manual', 'indicative', 'low', 'snapshot', 'active'
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE id = 'off-contixo-r3-amazon');

INSERT INTO offers (
  id, product_id, retailer_id, market_id, affiliate_program_id, currency_code,
  base_price_minor, stock_status, redirect_key, source, freshness_class,
  confidence, price_verification, offer_status
)
SELECT 'off-bittle-x-v2-amazon', 'prod-petoi-bittle-x-v2', 'ret-amazon', 'us', 'ap-amazon-us', 'USD', 33900, 'unknown', 'dog-bittle-x-v2-lite-amazon', 'manual', 'indicative', 'low', 'snapshot', 'active'
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE id = 'off-bittle-x-v2-amazon');

INSERT INTO offers (
  id, product_id, retailer_id, market_id, affiliate_program_id, currency_code,
  base_price_minor, stock_status, redirect_key, source, freshness_class,
  confidence, price_verification, offer_status
)
SELECT 'off-mechdog-standard-amazon', 'prod-mechdog-standard', 'ret-amazon', 'us', 'ap-amazon-us', 'USD', 29999, 'unknown', 'dog-mechdog-standard-amazon', 'manual', 'indicative', 'low', 'snapshot', 'active'
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE id = 'off-mechdog-standard-amazon');

INSERT INTO redirect_links (key, offer_id, active)
SELECT 'dog-ruko-18011-amazon', 'off-ruko-18011-amazon', 1
WHERE NOT EXISTS (SELECT 1 FROM redirect_links WHERE key = 'dog-ruko-18011-amazon');

INSERT INTO redirect_links (key, offer_id, active)
SELECT 'dog-contixo-r3-pink-amazon', 'off-contixo-r3-amazon', 1
WHERE NOT EXISTS (SELECT 1 FROM redirect_links WHERE key = 'dog-contixo-r3-pink-amazon');

INSERT INTO redirect_links (key, offer_id, active)
SELECT 'dog-bittle-x-v2-lite-amazon', 'off-bittle-x-v2-amazon', 1
WHERE NOT EXISTS (SELECT 1 FROM redirect_links WHERE key = 'dog-bittle-x-v2-lite-amazon');

INSERT INTO redirect_links (key, offer_id, active)
SELECT 'dog-mechdog-standard-amazon', 'off-mechdog-standard-amazon', 1
WHERE NOT EXISTS (SELECT 1 FROM redirect_links WHERE key = 'dog-mechdog-standard-amazon');

INSERT INTO questionnaires (id, category_id, version, status, schema_json)
SELECT 'q-robot-dogs-v1', 'cat-robot-dogs', 1, 'draft', '{"version":1,"source":"apps/web/src/content/matcher-questions.ts","set":"ROBOT_DOG_QUESTIONS"}'
WHERE NOT EXISTS (SELECT 1 FROM questionnaires WHERE id = 'q-robot-dogs-v1');

INSERT INTO scoring_configs (
  id, questionnaire_id, version, weights_json, hard_exclusions_json,
  class_eligibility_json, tiebreak_tolerances_json, status
)
SELECT
  'sc-robot-dogs-v1',
  'q-robot-dogs-v1',
  1,
  '{"cleansCoverage":55,"power":0,"priceTier":45,"poolSize":0}',
  '{"environmentMismatch":false,"poolTooLong":false}',
  '{"default":["robot_dog_toy","programmable_quadruped"],"byPrimaryNeed":{"rc_toy":["robot_dog_toy"],"stem_kit":["programmable_quadruped"],"either":["robot_dog_toy","programmable_quadruped"]}}',
  '{"totalPricePctWithin":1,"deliveryDaysWithin":1,"requireSameWarrantyBand":true}',
  'draft'
WHERE NOT EXISTS (SELECT 1 FROM scoring_configs WHERE id = 'sc-robot-dogs-v1');
