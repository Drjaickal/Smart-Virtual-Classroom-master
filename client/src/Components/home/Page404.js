import React from 'react'
import { Link } from 'react-router-dom';
import { Button, Image } from 'semantic-ui-react';

import styled from "styled-components";

export default function Page404() {
  return (
    <div>
      <ErrorPage>
        <ErrorHeader></ErrorHeader>
        {/* THE FIX IS HERE: Removed process.env.PUBLIC_URL */}
        <Image centered src={"/404.jpg"}  alt="Sad computer" /><br/>
        <ErrorTitle> Page Not Found</ErrorTitle>

        <ErrorMessage>
          The page you are looking for could not be found.
        </ErrorMessage>
        <ErrorMessage>
            <Link to="/">
            <Button negative> Home</Button>
            </Link>
        </ErrorMessage>
      </ErrorPage>
    </div>
  );
}
const ErrorPage = styled.div`
  margin: 0 0 100px;
  text-align: center;
`;
const ErrorHeader = styled.div`
  width: 112px;
`;
const ErrorTitle = styled.div`
  font-family: "Roboto", Arial, sans-serif;
  font-size: 31px;
`;
const ErrorMessage = styled.div`
margin: 1% 1% 1% 1%;
`;