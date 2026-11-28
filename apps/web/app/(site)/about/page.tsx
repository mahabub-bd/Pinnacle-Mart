import type { Metadata } from 'next';

import { apiGet } from '@/lib/api';

import { getSiteSettings } from '@/lib/content';

import { initials } from '@/lib/format';

import type { Client, TeamMember, Testimonial } from '@pinnacle/types';


import { ArrowRight, Quote, Users } from '@/components/icons';

import { CtaBand } from '@/components/cta-band';

import { Markdown } from '@/components/markdown';

import Link from 'next/link';



export const dynamic = 'force-dynamic';



export const metadata: Metadata = {

  title: 'About',

  description:

    'Pinnacle Mart is a software engineering and IT consultancy in Dhaka, building the operational systems businesses depend on since 2016.',

};



const principles = [

  {

    label: 'PRINCIPLE / 01',

    title: 'Boring where it counts',

    copy: 'Money, stock and patient records get the least clever solution that is provably correct. Novelty belongs in the interface, not the ledger.',

  },

  {

    label: 'PRINCIPLE / 02',

    title: 'Write it down',

    copy: 'Definitions, decisions and the reason behind them live in the repository. A system nobody can explain is a system nobody can change.',

  },

  {

    label: 'PRINCIPLE / 03',

    title: 'One owner per number',

    copy: 'Every metric has a person who signs off its definition. That single habit prevents most of the arguments that stall a rollout.',

  },

  {

    label: 'PRINCIPLE / 04',

    title: 'Leave the team able to run it',

    copy: 'Your infrastructure, your repository, your runbook. We measure a handover by what happens on the first Monday without us.',

  },

];



export default async function AboutPage() {

  const [team, settings, testimonials, clients] = await Promise.all([

    apiGet<TeamMember[]>('/api/team'),

    getSiteSettings(),

    apiGet<Testimonial[]>('/api/testimonials'),
    apiGet<Client[]>('/api/clients'),

  ]);



  const quote = testimonials[0];



  return (

    <>

      <header className="masthead">

        <div className="container">

          <p className="eyebrow">About</p>

          <h1 className="masthead__title">We build the unglamorous systems.</h1>

          <p className="masthead__lede">

            Pinnacle Mart is a consultancy of engineers and operators in Dhaka. We work on the seam

            between a business process and the software that is supposed to support it.

          </p>

          <p className="masthead__meta">

            <span>Founded {settings.foundedYear}</span>

            <span>Banani, Dhaka</span>

            <span>Working remotely across time zones</span>

          </p>

        </div>

      </header>



      <section className="section section--flush">

        <div className="container detail">

          <div className="detail__body">

            <Markdown

              content={`We started in ${settings.foundedYear} building an inventory system for a distributor who had run the business from a ledger for eleven years. The software was the easy part. The hard part was deciding what "in stock" meant in four different buildings.



That lesson still shapes how we work. Before we write code, we sit with the people who will use the system, watch the tasks it has to make easier, and write down the definitions everyone has quietly disagreed about for years.



We are deliberately small. A principal consultant stays on every engagement from the first call to the handover, and the engineers who build the system are the ones who support it. We take on work we can finish, say no when we are not the right fit, and price in writing before anything starts.



Most of our clients come from operations, finance or clinical teams who are tired of maintaining a spreadsheet that three people understand. If that sounds familiar, we should talk.`}

            />

          </div>



          <aside className="detail__aside">

            <div className="fact">

              <span className="fact__label">Disciplines</span>

              <span className="fact__value">Software engineering · platform · data · delivery</span>

            </div>

            <div className="fact">

              <span className="fact__label">Based in</span>

              <span className="fact__value">{settings.address}</span>

            </div>

            <div className="fact">

              <span className="fact__label">Clients</span>

              <span className="fact__value">{clients.length} operations teams in production</span>

            </div>

            <Link href="/contact" className="btn btn--primary btn--block">

              Work with us

              <ArrowRight size={16} className="arrow" />

            </Link>

          </aside>

        </div>

      </section>



      <section className="section" aria-labelledby="principles-title">

        <div className="container">

          <div className="section-head">

            <div>

              <p className="eyebrow">How we decide</p>

              <h2 className="section-title" id="principles-title">

                Four rules we do not trade away.

              </h2>

            </div>

          </div>

          <div className="principle-grid">

            {principles.map((principle) => (

              <div className="principle" key={principle.title}>

                <span className="principle__num">{principle.label}</span>

                <div>

                  <h3>{principle.title}</h3>

                  <p>{principle.copy}</p>

                </div>

              </div>

            ))}

          </div>

        </div>

      </section>



      <section className="section" aria-labelledby="team-title">

        <div className="container">

          <div className="section-head">

            <div>

              <p className="eyebrow">The team</p>

              <h2 className="section-title" id="team-title">

                Small enough to remember your system.

              </h2>

            </div>

            <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>

              <Users size={14} />

              {team.length} in the core team

            </span>

          </div>



          {team.length === 0 ? (

            <div className="empty-state">

              <h3>No team members published.</h3>

              <p>Add the team in the admin panel to show them here.</p>

            </div>

          ) : (

            <div className="team-grid">

              {team.map((member) => (

                <article className="team-card" key={member.id}>

                  <span className="team-card__monogram" aria-hidden="true">

                    {initials(member.name)}

                  </span>

                  <div>

                    <h3 className="team-card__name">{member.name}</h3>

                    <p className="team-card__role">{member.role}</p>

                  </div>

                  <p className="team-card__bio">{member.bio}</p>

                  {member.focus.length > 0 ? (

                    <div className="tag-list">

                      {member.focus.map((item) => (

                        <span className="tag" key={item}>

                          {item}

                        </span>

                      ))}

                    </div>

                  ) : null}

                </article>

              ))}

            </div>

          )}

        </div>

      </section>



      {quote ? (

        <section className="section" aria-label="Client quote">

          <div className="container">

              <figure className="quote" style={{ maxWidth: '48rem' }}>

                <Quote size={22} style={{ color: 'var(--accent)', marginBottom: '1rem' }} />

                <blockquote className="quote__text" style={{ maxWidth: '34ch' }}>

                  {quote.quote}

                </blockquote>

                <figcaption className="quote__by">

                  <strong>{quote.author}</strong>

                  <span>{quote.role}</span>

                  <span>{quote.company}</span>

                </figcaption>

              </figure>

          </div>

        </section>

      ) : null}



      {clients.length > 0 ? (

        <section className="strip" aria-label="Clients">

          <div className="container strip__inner">

            <span className="strip__label">In production for</span>

            <ul className="strip__list">

              {clients.map((client) => (

                <li className="strip__item" key={client.name}>

                  {client.name}

                </li>

              ))}

            </ul>

          </div>

        </section>

      ) : null}



      <CtaBand

        title="A short call is usually enough to know."

        copy="Tell us what is breaking. We will tell you whether we are the right team for it."

        primary={{ href: '/contact', label: 'Start a conversation' }}

        secondary={{ href: '/work', label: 'Read a case study' }}

      />

    </>

  );

}



