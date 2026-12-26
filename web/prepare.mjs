import { copyFile, mkdir } from 'node:fs/promises'
import { dirname,join } from 'node:path'
export async function prepare(out){
  for (const file of 'web/logic.mjs src/parse.mjs src/profile.mjs src/proposal.mjs'.split(' ')) {
    const destination=join(out,file)
    await mkdir(dirname(destination),{recursive:true})
    await copyFile(file,destination)
  }
}
