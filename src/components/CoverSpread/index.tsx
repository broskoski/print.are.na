import React, { MutableRefObject, useEffect } from "react"
import styled from "styled-components"

import { Channel } from "../../types"
import { toInches } from "lib/pageSize"

const PAGE_DEPTH = 1 / 444
const SPINE_OFFSET = 0.06
// Bleed added to each cover panel around the trimmed page size
const BLEED_WIDTH = 0.125
const BLEED_HEIGHT = 0.25
const DEFAULT_PAGE_WIDTH = 4.25
const DEFAULT_PAGE_HEIGHT = 6.875

const Container = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  background: blue;
  z-index: 100;
  display: flex;
  justify-content: center;
  align-items: center;
`

const Interior = styled.div<{ pages: number; panelWidth: number }>`
  height: var(--bindery-page-height);
  width: ${props =>
    props.pages * PAGE_DEPTH + SPINE_OFFSET + props.panelWidth * 2}in;
  background: white;
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0.1in;
  overflow: hidden;
`

const Spine = styled.div<{ pages: number }>`
  height: 100%;
  width: ${props => props.pages * PAGE_DEPTH + SPINE_OFFSET}in;
  padding-top: 0.2in;

  position: relative;
  box-sizing: border-box;
  display: flex;
  justify-content: center;

  // border-left: 1px solid gray;
  // border-right: 1px solid gray;
`

const SpineTitleHolder = styled.div<{ pages: number }>`
  transform-origin: 0 0;
  transform: rotate(90deg) translateY(-${props => props.pages * PAGE_DEPTH + SPINE_OFFSET}in)
    translateX(0.35in);

  width: var(--bindery-sheet-width);
  height: ${props => props.pages * PAGE_DEPTH + SPINE_OFFSET}in;
  position: absolute;
  left: -1px;
  right: 0;
  top: 0;

  line-height: ${props => props.pages * PAGE_DEPTH + SPINE_OFFSET}in;

  display: flex;
  align-items: center;

  ${props =>
    props.pages &&
    props.pages < 90 &&
    `
    font-size: 10px;
  `}

  ${props =>
    props.pages &&
    props.pages < 30 &&
    `
    display: none;
  `}
`

const Logo = styled.img.attrs({ src: "/logo.png" })`
  width: 25px;
  height: auto;
`

const Title = styled.h6`
  margin: 0;
  font-size: 13pt;
  font-weight: normal;
`

const Author = styled.div`
  margin: 0;
  font-size: 13pt;
`

const URL = styled.div`
  margin: 0;
  font-size: 8pt;
  line-height: 13pt;
`

const Page = styled.div<{ panelWidth: number }>`
  width: ${props => props.panelWidth}in;
  height: calc(var(--bindery-page-height) - 0.5in);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 0.25in;
  position: relative;
`

const CoverInner = styled.div`
  padding-left: 0.35in;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: calc(var(--bindery-page-height) - 0.5in);
`

const Buttons = styled.div`
  position: absolute;
  top: 1em;
  right: 1em;
  display: flex;
  align-items: center;
  justify-content: center;

  @media print {
    display: none;
  }
`

const PrintButton = styled.button``

const CloseButton = styled.button``

interface CoverSpreadProps {
  bookRef: MutableRefObject<null | HTMLDivElement>
  channel: Channel
  pageWidth?: string
  pageHeight?: string
  onClose: () => void
}

const CoverSpread: React.FC<CoverSpreadProps> = ({
  channel,
  pageWidth,
  pageHeight,
  onClose,
}) => {
  const panelWidth = (toInches(pageWidth) || DEFAULT_PAGE_WIDTH) + BLEED_WIDTH
  const panelHeight =
    (toInches(pageHeight) || DEFAULT_PAGE_HEIGHT) + BLEED_HEIGHT

  const singlePageCount = document.body.getElementsByClassName("📖-print-sheet")
    .length
  const gridSpreadCount = document.body.getElementsByClassName(
    "📖-spread-wrapper"
  ).length
  const flipBookSpreadCount = document.body.getElementsByClassName("📖-page3d")
    .length

  const spreadCount = Math.max(gridSpreadCount, flipBookSpreadCount)

  const pageCount = singlePageCount > 0 ? singlePageCount : spreadCount * 2

  const author =
    (channel.owner && channel.owner.class === "Group"
      ? channel.owner.name
      : channel.user.username) || ""

  const slug =
    (channel.owner && channel.owner.class === "Group"
      ? channel.owner.slug
      : channel.user.slug) || ""

  useEffect(() => {
    // Create and append style
    const head = document.head || document.getElementsByTagName("head")[0]
    const style = document.createElement("style")
    const css = `@page {
      size: ${panelWidth * 2 +
        pageCount * PAGE_DEPTH +
        SPINE_OFFSET}in ${panelHeight}in !important;
      margin: 0 !important;
    }`

    style.id = "coverStyle"
    style.appendChild(document.createTextNode(css))
    head.appendChild(style)

    // Now make sure to hide the bookEl
    const bookEl = document.body.getElementsByClassName("📖-root")[0]
    if (bookEl && bookEl instanceof HTMLElement) {
      bookEl.style.display = "none"
    }

    return () => {
      head.removeChild(style)
      if (bookEl && bookEl instanceof HTMLElement) {
        bookEl.style.display = "block"
      }
    }
  })

  return (
    <Container>
      <Interior pages={pageCount} panelWidth={panelWidth}>
        <Page panelWidth={panelWidth}>
          <Logo />
          <URL>{`https://www.are.na/${slug}/${channel.slug}`}</URL>
        </Page>
        <Spine pages={pageCount}>
          <SpineTitleHolder pages={pageCount}>{channel.title}</SpineTitleHolder>
        </Spine>
        <Page panelWidth={panelWidth}>
          <CoverInner>
            <Title>{channel.title}</Title>
            <div>
              <Author>{author}</Author>
              {channel.collaborators &&
                channel.collaborators.map(c => {
                  return <Author>{c.username}</Author>
                })}
            </div>
          </CoverInner>
        </Page>
      </Interior>
      <Buttons className="no-print">
        <PrintButton
          className="📖-control 📖-btn 📖-btn-main"
          onClick={() => {
            window.print()
          }}
        >
          Print Cover
        </PrintButton>
        <CloseButton
          className="📖-control 📖-btn 📖-btn-main"
          onClick={onClose}
        >
          Close
        </CloseButton>
      </Buttons>
    </Container>
  )
}

export default CoverSpread
