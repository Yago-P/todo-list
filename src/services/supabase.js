""

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qmcszaqyuyfjfsvefess.supabase.co'
const supabaseKey = 'sb_publishable_tTjMJe9EwLYcy3PkcouGew_Mk1rmzgy'

export const supabase = createClient(supabaseUrl, supabaseKey)