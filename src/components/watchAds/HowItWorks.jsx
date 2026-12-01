import { Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { howItWorksSteps } from '../../data/dummyData.js'
import { ROUTES } from '../../utils/constants.js'
import styles from './HowItWorks.module.css'

/** Explains the watch-to-withdraw flow and links to the user's wallet. */
function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-title" className={styles.card}>
      <header className={styles.header}>
        <h2 className={styles.title} id="how-it-works-title">How It Works</h2>
        <Link className={styles.walletLink} to={ROUTES.wallet}>
          <Wallet aria-hidden="true" size={15} />
          View My Wallet
        </Link>
      </header>

      <ol className={styles.steps}>
        {howItWorksSteps.map((step, index) => {
          return (
            <li className={styles.step} key={step.id}>
              <span aria-hidden="true" className={styles.stepNumber}>{index + 1}</span>
              <img
                alt={step.imageAlt}
                className={styles.stepImage}
                height={step.imageHeight}
                loading="lazy"
                src={step.image}
                width={step.imageWidth}
              />
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.description}>{step.description}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default HowItWorks
