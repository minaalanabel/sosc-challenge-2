import Placeholder from '../components/Placeholder'

export default function ForkCheckPage() {
  return (
    <Placeholder
      piece={3}
      points={[
        'Enter a fork like octocat/hello-world and find its upstream parent',
        'See how many commits your fork is behind and ahead',
        'See files upstream changed, and which of them you also changed (likely clashes)',
      ]}
    />
  )
}
