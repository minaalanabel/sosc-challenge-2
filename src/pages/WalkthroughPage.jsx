import Placeholder from '../components/Placeholder'

export default function WalkthroughPage() {
  return (
    <Placeholder
      piece={4}
      points={[
        'A diagram of upstream, origin (your fork) and your local clone',
        'Step through fetch, switch, merge and push one command at a time',
        'See what changed in the diagram after each command',
      ]}
    />
  )
}
