import { Banknote, ChevronRight, Coins, Play, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { howItWorksSteps } from '../../data/dummyData.js'
import styles from './HowItWorks.module.css'

const stepIcons = { Play, Coins, Banknote }

/** Explains the watch-to-withdraw flow and links to the user's wallet. */
function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-title" className={styles.card}>
      <header className={styles.header}>
        <h2 className={styles.title} id="how-it-works-title">How It Works</h2>
        <Link className={styles.walletLink} to="/wallet">
          <Wallet aria-hidden="true" size={15} />
          View My Wallet
        </Link>
      </header>

      <ol className={styles.steps}>
        {howItWorksSteps.map((step, index) => {
          const StepIcon = stepIcons[step.icon]
          return (
            <li className={styles.step} key={step.id}>
              <span aria-hidden="true" className={styles.stepNumber}>{index + 1}</span>
              <span aria-hidden="true" className={`${styles.stepIcon} ${styles[`icon_${step.id}`]}`}>
                <StepIcon size={20} strokeWidth={1.8} />
              </span>
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.description}>{step.description}</p>
              </div>
              {index < howItWorksSteps.length - 1 && (
                <ChevronRight aria-hidden="true" className={styles.arrow} size={19} />
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default HowItWorks
