UPDATE storage.buckets
SET public = false
WHERE id IN ('full-papers', 'payment-proofs');
