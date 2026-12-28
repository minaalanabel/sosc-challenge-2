import Placeholder from '../components/Placeholder'

export default function ConflictPage() {
  return (
    <Placeholder
      piece={2}
      points={[
        'Paste a conflicted file with <<<<<<<, ======= and >>>>>>> markers',
        'See what your side (current) changed and what the incoming side changed',
        'Get plain-language next steps and the Git commands to finish',
      ]}
    />
  )
}
