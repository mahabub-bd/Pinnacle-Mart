import type { Metadata } from 'next';

import { apiGet } from '@/lib/api';

import { getSiteSettings } from '@/lib/content';

import { initials } from '@/lib/format';

import type { Client, TeamMember, Testimonial } from '@pinnacle/types';


import { ArrowRight, Users } from '@/components/icons';

import { CtaBand } from '@/components/cta-band';

import { Markdown } from '@/components/markdown';

import { TestimonialsSection } from '@/components/testimonials-section';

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



  return (

    <>

      <header className="border-b border-line py-[clamp(2rem,4vw,3rem)] pt-[clamp(3rem,6vw,5rem)]">

        <div className="container">

          <p className="eyebrow">About</p>

          <h1 className="mt-4 max-w-[24ch] text-[clamp(2.25rem,5vw,3.8rem)] leading-none tracking-[-0.038em]">We build the unglamorous systems.</h1>

          <p className="mt-[1.25rem] max-w-[56ch] text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.55] text-fg-2">

            Pinnacle Mart is a consultancy of engineers and operators in Dhaka. We work on the seam

            between a business process and the software that is supposed to support it.

          </p>

          <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-[0.9rem] [&>span+span]:before:h-1 [&>span+span]:before:w-1 [&>span+span]:before:flex-none [&>span+span]:before:rounded-full [&>span+span]:before:bg-line-strong [&>span+span]:before:content-['']">

            <span>Founded {settings.foundedYear}</span>

            <span>Banani, Dhaka</span>

            <span>Working remotely across time zones</span>

          </p>

        </div>

      </header>



      <section className="section section--flush">

        <div className="container detail">

          <div className="max-w-[62ch]">

            <Markdown

              content={`We started in ${settings.foundedYear} building an inventory system for a distributor who had run the business from a ledger for eleven years. The software was the easy part. The hard part was deciding what "in stock" meant in four different buildings.



That lesson still shapes how we work. Before we write code, we sit with the people who will use the system, watch the tasks it has to make easier, and write down the definitions everyone has quietly disagreed about for years.



We are deliberately small. A principal consultant stays on every engagement from the first call to the handover, and the engineers who build the system are the ones who support it. We take on work we can finish, say no when we are not the right fit, and price in writing before anything starts.



Most of our clients come from operations, finance or clinical teams who are tired of maintaining a spreadsheet that three people understand. If that sounds familiar, we should talk.`}

            />

          </div>



          <aside className="grid content-start gap-6 border-t border-line pt-[1.25rem]">

            <div className="grid gap-1">

              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Disciplines</span>

              <span className="text-[0.9375rem] text-fg">Software engineering · platform · data · delivery</span>

            </div>

            <div className="grid gap-1">

              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Based in</span>

              <span className="text-[0.9375rem] text-fg">{settings.address}</span>

            </div>

            <div className="grid gap-1">

              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Clients</span>

              <span className="text-[0.9375rem] text-fg">{clients.length} operations teams in production</span>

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

          <div className="grid border-t border-line min-[760px]:grid-cols-2 min-[760px]:gap-x-12">

            {principles.map((principle) => (

              <div className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-line py-6" key={principle.title}>

                <span className="pt-[0.3rem] font-mono text-[11px] text-accent">{principle.label}</span>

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

            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-line bg-line min-[700px]:grid-cols-2 min-[1020px]:grid-cols-4">

              {team.map((member) => (

                <article className="grid content-start gap-[0.9rem] bg-surface p-6" key={member.id}>

                  <span className="grid h-12 w-12 place-items-center rounded-full border border-line-strong bg-accent-wash font-mono text-sm tracking-[0.06em] text-accent" aria-hidden="true">

                    {initials(member.name)}

                  </span>

                  <div>

                    <h3 className="text-[1.0625rem] font-medium tracking-[-0.015em]">{member.name}</h3>

                    <p className="mt-[0.15rem] font-mono text-[10px] uppercase tracking-[0.1em] text-fg-3">{member.role}</p>

                  </div>

                  <p className="text-sm leading-[1.55] text-fg-2">{member.bio}</p>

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



      <TestimonialsSection
        testimonials={testimonials}
        eyebrow="Client voices"
        title="What clients say after launch."
        headingId="about-voices-title"
      />



      {clients.length > 0 ? (

        <section className="border-b border-line border-t bg-bg-2 max-[700px]:[&_.strip__inner]:flex-col max-[700px]:[&_.strip__inner]:items-start max-[700px]:[&_.strip__inner]:gap-[0.6rem] max-[700px]:[&_.strip__list]:grid max-[700px]:[&_.strip__list]:grid-cols-2 max-[700px]:[&_.strip__list]:gap-x-4 max-[700px]:[&_.strip__list]:gap-y-[0.4rem] max-[700px]:[&_.strip__list]:w-full max-[700px]:[&_.strip__item+*]:border-l-0 max-[700px]:[&_.strip__item+*]:pl-0" aria-label="Clients">

          <div className="container strip__inner flex flex-wrap items-center gap-x-8 gap-y-4 py-[1.15rem] max-[700px]:flex-col max-[700px]:items-start max-[700px]:gap-[0.6rem]">

            <span className="flex-none font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">In production for</span>

            <ul className="flex flex-wrap items-center gap-x-[1.75rem] gap-y-[0.75rem]">

              {clients.map((client) => (

                <li className="text-[0.9375rem] font-medium tracking-[-0.01em] text-fg-2 [&+&]:border-l [&+&]:border-line-strong [&+&]:pl-[1.75rem]" key={client.name}>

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



