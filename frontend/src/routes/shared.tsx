import { useEffect, useState } from 'react'
import { Link, Redirect, useLocation } from 'wouter'
import { Puzzle } from '../components/puzzle'
import { Workspace } from '../components/workspace'
import { isNew, type Row } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { findPuzzle } from '../lib/share'
import { SHOTS } from '../lib/stage'

/** A puzzle somebody sent. It opens without an account or a menu, and ends in one way on: Pip. */
export function Shared({ id }: { id: string }) {
  const [row, setRow] = useState<Row | null>(), [done, setDone] = useState(false), [, go] = useLocation(), fresh = isNew(useProgress())
  useEffect(() => { void findPuzzle(id).then(r => setRow(r ?? null)) }, [id])
  if (row === null) return <Redirect to="/" />
  return (
    <Workspace shot={SHOTS.play}>
      <h1 className="mb-3 text-[1.2rem] [font-stretch:108%] md:mb-6 md:text-[clamp(1.8rem,3.6vw,3.3rem)] short:mb-3 short:text-[1.3rem]">Your friend solved this. Can you?</h1>
      {row ? <Puzzle row={row} friend nextLabel="Learn with Pip" onSolved={() => { useProgress.getState().showUp(); setDone(true) }} onNext={() => go('/')} /> : <p className="min-h-72 text-xl">Setting up the board…</p>}
      {fresh && !done && <p className="mt-5">New to chess? <Link href="/" className="font-semibold underline decoration-2 underline-offset-4">Start at level 0</Link> and come back for this.</p>}
    </Workspace>
  )
}
