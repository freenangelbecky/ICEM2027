// app/auth/callback/route.ts - VERSION SIMPLE
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const token_hash = requestUrl.searchParams.get('token_hash')
  const type = requestUrl.searchParams.get('type')
  const error = requestUrl.searchParams.get('error')
  const error_description = requestUrl.searchParams.get('error_description')

  console.log('[Auth Callback] Params:', { token_hash, type, error })

  if (error) {
    return NextResponse.redirect(
      `${requestUrl.origin}/auth/login?error=${encodeURIComponent(error_description || error)}`
    )
  }

  // Si c'est une confirmation email
  if (type === 'signup' || type === 'email') {
    if (!token_hash) {
      return NextResponse.redirect(
        `${requestUrl.origin}/auth/login?error=${encodeURIComponent('Token manquant')}`
      )
    }

    try {
      // Vérifier le token avec Supabase Admin
      const { data, error: verifyError } = await supabaseAdmin.auth.verifyOtp({
        token_hash,
        type: 'signup'
      })

      if (verifyError) {
        console.error('[Auth Callback] Verify error:', verifyError)
        return NextResponse.redirect(
          `${requestUrl.origin}/auth/login?error=${encodeURIComponent('Token invalide ou expiré')}`
        )
      }

      console.log('[Auth Callback] Email confirmé:', data.user?.email)

      // Succès
      return NextResponse.redirect(
        `${requestUrl.origin}/auth/login?message=${encodeURIComponent('✅ Email confirmé ! Vous pouvez vous connecter.')}`
      )
    } catch (error: any) {
      console.error('[Auth Callback] Error:', error)
      return NextResponse.redirect(
        `${requestUrl.origin}/auth/login?error=${encodeURIComponent('Erreur lors de la confirmation')}`
      )
    }
  }

  // Redirection par défaut
  return NextResponse.redirect(`${requestUrl.origin}/auth/login`)
}